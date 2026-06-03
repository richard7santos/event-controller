import React, { useState, useContext, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { databases, DATABASE_ID, USUARIOS_COLLECTION_ID } from "../../services/appWriteConfig";
import { AppContext } from "../../context/AppContext";

const UserAdmin = () => {
    const { user, isAdmin } = useContext(AppContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null); // $id do doc sendo atualizado

    useFocusEffect(
        useCallback(() => {
            if (isAdmin) fetchUsers();
        }, [isAdmin])
    );

    if (!isAdmin) {
        return (
            <View style={styles.centered}>
                <Text style={styles.restricted}>Acesso restrito a administradores.</Text>
            </View>
        );
    }

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await databases.listDocuments(DATABASE_ID, USUARIOS_COLLECTION_ID);
            setUsers(response.documents);
        } catch (error) {
            Alert.alert("Erro", "Não foi possível carregar os usuários.\n\nVerifique se os documentos da coleção têm permissão de leitura para usuários autenticados.");
        } finally {
            setLoading(false);
        }
    };

    const handleChangeRole = (doc) => {
        if (doc.userId === user.$id) {
            Alert.alert("Atenção", "Você não pode alterar o seu próprio perfil.");
            return;
        }
        const newRole = doc.role === "admin" ? "default" : "admin";
        const roleLabel = newRole === "admin" ? "Administrador" : "Usuário padrão";

        Alert.alert(
            "Alterar perfil",
            `Deseja tornar ${doc.name} um ${roleLabel}?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Confirmar",
                    onPress: () => applyRoleChange(doc, newRole),
                },
            ]
        );
    };

    const applyRoleChange = async (doc, newRole) => {
        setUpdating(doc.$id);
        try {
            await databases.updateDocument(DATABASE_ID, USUARIOS_COLLECTION_ID, doc.$id, { role: newRole });
            setUsers((prev) =>
                prev.map((u) => (u.$id === doc.$id ? { ...u, role: newRole } : u))
            );
        } catch (error) {
            Alert.alert("Erro", "Não foi possível alterar o perfil. Verifique as permissões do documento no Appwrite.");
        } finally {
            setUpdating(null);
        }
    };

    const renderItem = ({ item }) => {
        const isSelf = item.userId === user.$id;
        const isItemAdmin = item.role === "admin";
        const isUpdating = updating === item.$id;

        return (
            <View style={styles.card}>
                <View style={styles.avatarCol}>
                    <View style={[styles.avatarCircle, isItemAdmin && styles.avatarCircleAdmin]}>
                        <Ionicons
                            name={isItemAdmin ? "shield-checkmark" : "person"}
                            size={22}
                            color={isItemAdmin ? "#0F62AC" : "#888"}
                        />
                    </View>
                </View>

                <View style={styles.infoCol}>
                    <Text style={styles.userName}>
                        {item.name}
                        {isSelf ? (
                            <Text style={styles.selfTag}> (você)</Text>
                        ) : null}
                    </Text>
                    <Text style={styles.userEmail} numberOfLines={1}>{item.email}</Text>
                    <View style={[styles.badge, isItemAdmin ? styles.badgeAdmin : styles.badgeUser]}>
                        <Text style={styles.badgeText}>
                            {isItemAdmin ? "Admin" : "Usuário"}
                        </Text>
                    </View>
                </View>

                {!isSelf && (
                    <TouchableOpacity
                        style={[styles.toggleBtn, isItemAdmin ? styles.toggleToUser : styles.toggleToAdmin]}
                        onPress={() => handleChangeRole(item)}
                        disabled={!!updating}
                    >
                        {isUpdating ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.toggleText}>
                                {isItemAdmin ? "→ Usuário" : "→ Admin"}
                            </Text>
                        )}
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0F62AC" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.countLabel}>
                {users.length} usuário{users.length !== 1 ? "s" : ""} cadastrado{users.length !== 1 ? "s" : ""}
            </Text>
            <FlatList
                data={users}
                keyExtractor={(item) => item.$id}
                renderItem={renderItem}
                contentContainerStyle={{ paddingBottom: 24 }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f0f4f8",
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    restricted: {
        fontSize: 16,
        color: "#cc0000",
        textAlign: "center",
    },
    countLabel: {
        fontSize: 13,
        color: "#888",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },

    // ── Card ───────────────────────────────────────────────────────────────
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginBottom: 10,
        borderRadius: 12,
        padding: 14,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.07,
        shadowRadius: 4,
    },
    avatarCol: {
        marginRight: 12,
    },
    avatarCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#f0f4f8",
        justifyContent: "center",
        alignItems: "center",
    },
    avatarCircleAdmin: {
        backgroundColor: "#dbeafe",
    },
    infoCol: {
        flex: 1,
    },
    userName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1a1a2e",
        marginBottom: 2,
    },
    selfTag: {
        fontWeight: "400",
        color: "#888",
        fontSize: 13,
    },
    userEmail: {
        fontSize: 12,
        color: "#666",
        marginBottom: 6,
    },
    badge: {
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 2,
        borderRadius: 10,
    },
    badgeAdmin: {
        backgroundColor: "#dbeafe",
    },
    badgeUser: {
        backgroundColor: "#f0f0f0",
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "600",
        color: "#444",
    },

    // ── Toggle button ──────────────────────────────────────────────────────
    toggleBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        minWidth: 80,
        alignItems: "center",
        marginLeft: 8,
    },
    toggleToAdmin: {
        backgroundColor: "#0F62AC",
    },
    toggleToUser: {
        backgroundColor: "#e67e22",
    },
    toggleText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "700",
    },
});

export default UserAdmin;
