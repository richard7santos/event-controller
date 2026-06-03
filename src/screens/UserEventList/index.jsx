import React, { useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { databases, DATABASE_ID, EVENTOS_COLLECTION_ID } from "../../services/appWriteConfig";
import { AppContext } from "../../context/AppContext";
import { styles } from "./UserEventList.styles";
import EventItem from "../../components/EventItem";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";

const UserEventsList = () => {
    const navigation = useNavigation();
    const { user } = useContext(AppContext);
    const [userEvents, setUserEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const parseParticipant = (p) => {
        try { return JSON.parse(p); } catch { return null; }
    };

    const isUserInEvent = (evento) =>
        (evento.participantes || []).some((p) => {
            const obj = parseParticipant(p);
            return obj && obj.id === user.$id;
        });

    const fetchUserEvents = async () => {
        try {
            const { documents } = await databases.listDocuments(DATABASE_ID, EVENTOS_COLLECTION_ID);

            const eventosInscrito = documents
                .filter(isUserInEvent)
                .map((evento) => ({ id: evento.$id, ...evento }));

            setUserEvents(eventosInscrito);
        } catch (error) {
            console.error("Erro ao buscar eventos do usuário:", error.message);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            setLoading(true);
            fetchUserEvents();
        }, [])
    );

    const handleCancelarInscricao = async (eventoId) => {
        const evento = userEvents.find((e) => e.id === eventoId);
        const participantesAtualizados = (evento.participantes || []).filter((p) => {
            const obj = parseParticipant(p);
            return obj ? obj.id !== user.$id : true;
        });

        try {
            await databases.updateDocument(DATABASE_ID, EVENTOS_COLLECTION_ID, eventoId, {
                participantes: participantesAtualizados,
            });
            Alert.alert("Cancelado", "Inscrição cancelada.");
            fetchUserEvents();
        } catch (error) {
            console.error("Erro ao cancelar inscrição:", error.message);
            Alert.alert("Erro", "Não foi possível cancelar a inscrição.");
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#003366" />
            </View>
        );
    }

    if (userEvents.length === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.noEventsText}>Você não está inscrito em nenhum evento.</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={userEvents}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <View style={{ marginBottom: 16 }}>
                    <EventItem evento={item} />
                    <View style={actionStyles.row}>
                        <TouchableOpacity
                            style={actionStyles.qrButton}
                            onPress={() =>
                                navigation.navigate("EventQRCode", {
                                    eventoId: item.id,
                                    eventoNome: item.nome,
                                    eventoData: item.data,
                                    userId: user.$id,
                                })
                            }
                        >
                            <Ionicons name="qr-code-outline" size={18} color="#fff" />
                            <Text style={actionStyles.qrButtonText}>QR Code</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={actionStyles.cancelButton}
                            onPress={() => handleCancelarInscricao(item.id)}
                        >
                            <Text style={actionStyles.cancelButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
            contentContainerStyle={styles.container}
        />
    );
};

const actionStyles = StyleSheet.create({
    row: {
        flexDirection: "row",
        gap: 10,
        paddingHorizontal: 12,
        marginTop: 8,
    },
    qrButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0F62AC",
        paddingVertical: 10,
        borderRadius: 8,
        gap: 6,
    },
    qrButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    cancelButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#cc0000",
        paddingVertical: 10,
        borderRadius: 8,
    },
    cancelButtonText: {
        color: "#cc0000",
        fontSize: 14,
        fontWeight: "600",
    },
});

export default UserEventsList;
