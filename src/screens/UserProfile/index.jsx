import React, { useState, useContext } from "react";
import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Switch,
    Alert,
    ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import { AppContext } from "../../context/AppContext";
import { USUARIOS_BUCKET_ID, getFileUrl } from "../../services/appWriteConfig";
import { uploadToAppwrite } from "../../utils/fileUtils";
import { styles } from "./UserProfile.styles";

// ── Field row ─────────────────────────────────────────────────────────────────
const FieldRow = ({
    field, label, icon, value, editable,
    keyboard, editingField, editValue,
    onStartEdit, onChangeEdit, onSave, onCancel, saving,
}) => {
    const isEditing = editingField === field;
    return (
        <View style={styles.fieldRow}>
            <Ionicons name={icon} size={20} color="#0F62AC" style={styles.fieldIcon} />
            <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>{label}</Text>
                {isEditing ? (
                    <TextInput
                        style={styles.fieldInput}
                        value={editValue}
                        onChangeText={onChangeEdit}
                        keyboardType={keyboard || "default"}
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={onSave}
                    />
                ) : (
                    <Text style={editable ? styles.fieldValue : styles.fieldValueDisabled}>
                        {value || (editable ? "Não informado" : "—")}
                    </Text>
                )}
            </View>
            {editable && (
                isEditing ? (
                    <View style={styles.editActions}>
                        <TouchableOpacity onPress={onSave} disabled={saving} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="checkmark-circle" size={26} color="#2ecc71" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onCancel} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close-circle" size={26} color="#e74c3c" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => onStartEdit(field, value)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Ionicons name="pencil-outline" size={19} color="#aaa" />
                    </TouchableOpacity>
                )
            )}
        </View>
    );
};

// ── Main screen ───────────────────────────────────────────────────────────────
const UserProfile = () => {
    const { user, userProfile, isAdmin, logout, updateUserProfile } = useContext(AppContext);

    const [editingField, setEditingField] = useState(null);
    const [editValue, setEditValue]     = useState("");
    const [saving, setSaving]           = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    if (!user || !userProfile) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0F62AC" />
            </View>
        );
    }

    // ── Field editing ────────────────────────────────────────────────────────
    const startEdit  = (field, currentValue) => { setEditingField(field); setEditValue(String(currentValue ?? "")); };
    const cancelEdit = () => { setEditingField(null); setEditValue(""); };
    const saveEdit   = async () => {
        if (!editingField) return;
        setSaving(true);
        try {
            await updateUserProfile({ [editingField]: editValue });
            setEditingField(null);
        } catch {
            Alert.alert("Erro", "Não foi possível salvar. Tente novamente.");
        } finally {
            setSaving(false);
        }
    };

    const fieldProps = { editingField, editValue, onStartEdit: startEdit, onChangeEdit: setEditValue, onSave: saveEdit, onCancel: cancelEdit, saving };

    // ── Student toggle ───────────────────────────────────────────────────────
    const toggleStudent = async (value) => {
        try {
            await updateUserProfile({
                isUnipacStudent: value,
                registrationNumber: value ? userProfile.registrationNumber : null,
            });
        } catch {
            Alert.alert("Erro", "Não foi possível salvar.");
        }
    };

    // ── Photo upload ─────────────────────────────────────────────────────────
    const uploadPhoto = async (uri) => {
        setUploadingPhoto(true);
        let fileId = null;
        try {
            fileId = await uploadToAppwrite(uri, USUARIOS_BUCKET_ID);
        } catch (uploadError) {
            console.error("Erro upload foto:", uploadError);
            Alert.alert(
                "Erro no upload",
                `Não foi possível enviar a foto.\n\n${uploadError?.message ?? String(uploadError)}`
            );
            setUploadingPhoto(false);
            return;
        }

        try {
            await updateUserProfile({ avatar: fileId });
        } catch (profileError) {
            console.error("Erro ao salvar avatar no perfil:", profileError);
            Alert.alert(
                "Foto enviada, perfil não atualizado",
                `A foto foi salva no Storage (id: ${fileId}), mas não foi possível vinculá-la ao perfil.\n\nVerifique se o atributo "avatar" (String, opcional) existe na coleção USUARIOS no Appwrite Console.\n\n${profileError?.message ?? String(profileError)}`
            );
        } finally {
            setUploadingPhoto(false);
        }
    };

    const pickPhotoFromGallery = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") { Alert.alert("Permissão negada", "Permita o acesso à galeria nas configurações."); return; }
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
        if (!result.canceled) await uploadPhoto(result.assets[0].uri);
    };

    const pickPhotoFromCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") { Alert.alert("Permissão negada", "Permita o acesso à câmera nas configurações."); return; }
        const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
        if (!result.canceled) await uploadPhoto(result.assets[0].uri);
    };

    const handleChangePhoto = () => {
        Alert.alert(
            "Foto de Perfil",
            "Como deseja selecionar a foto?",
            [
                { text: "Galeria", onPress: pickPhotoFromGallery },
                { text: "Câmera",  onPress: pickPhotoFromCamera  },
                { text: "Cancelar", style: "cancel" },
            ]
        );
    };

    const avatarUri = userProfile.avatar ? getFileUrl(userProfile.avatar, USUARIOS_BUCKET_ID) : null;

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.avatarOuter} onPress={handleChangePhoto} disabled={uploadingPhoto}>
                    <View style={styles.avatarWrapper}>
                        {avatarUri ? (
                            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                        ) : (
                            <Ionicons name="person-circle" size={80} color="#fff" />
                        )}
                    </View>
                    <View style={styles.cameraOverlay}>
                        {uploadingPhoto
                            ? <ActivityIndicator size="small" color="#fff" />
                            : <Ionicons name="camera" size={14} color="#fff" />
                        }
                    </View>
                </TouchableOpacity>

                <Text style={styles.headerName}>{userProfile.name}</Text>
                <View style={[styles.roleBadge, isAdmin ? styles.roleBadgeAdmin : styles.roleBadgeUser]}>
                    <Text style={styles.roleBadgeText}>{isAdmin ? "Administrador" : "Usuário"}</Text>
                </View>
            </View>

            {/* Informações Pessoais */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Informações Pessoais</Text>
                <FieldRow field="name"  label="Nome"     icon="person-outline" value={userProfile.name}  editable {...fieldProps} />
                <FieldRow field="email" label="E-mail"   icon="mail-outline"   value={userProfile.email} editable={false} {...fieldProps} />
                <FieldRow field="phone" label="Telefone" icon="call-outline"   value={userProfile.phone} editable keyboard="phone-pad" {...fieldProps} />
                <View style={styles.fieldRow}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#0F62AC" style={styles.fieldIcon} />
                    <View style={styles.fieldContent}>
                        <Text style={styles.fieldLabel}>Perfil</Text>
                        <Text style={styles.fieldValueDisabled}>{isAdmin ? "Administrador" : "Usuário"}</Text>
                    </View>
                </View>
            </View>

            {/* Endereço */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Endereço</Text>
                <FieldRow field="cep"        label="CEP"         icon="map-outline"             value={userProfile.cep}        editable keyboard="numeric" {...fieldProps} />
                <FieldRow field="address"    label="Logradouro"  icon="location-outline"        value={userProfile.address}    editable {...fieldProps} />
                <FieldRow field="number"     label="Número"      icon="home-outline"            value={userProfile.number}     editable keyboard="numeric" {...fieldProps} />
                <FieldRow field="complement" label="Complemento" icon="add-circle-outline"      value={userProfile.complement} editable {...fieldProps} />
            </View>

            {/* UNIPAC */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>UNIPAC</Text>
                <View style={styles.fieldRow}>
                    <Ionicons name="school-outline" size={20} color="#0F62AC" style={styles.fieldIcon} />
                    <View style={styles.fieldContent}>
                        <Text style={styles.fieldLabel}>Estudante UNIPAC</Text>
                        <Text style={styles.fieldValue}>{userProfile.isUnipacStudent ? "Sim" : "Não"}</Text>
                    </View>
                    <Switch
                        value={!!userProfile.isUnipacStudent}
                        onValueChange={toggleStudent}
                        trackColor={{ false: "#ccc", true: "#0F62AC" }}
                        thumbColor="#fff"
                    />
                </View>
                {userProfile.isUnipacStudent ? (
                    <FieldRow field="registrationNumber" label="Matrícula" icon="card-outline" value={userProfile.registrationNumber} editable keyboard="numeric" {...fieldProps} />
                ) : null}
            </View>

            {/* Sair */}
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                <Ionicons name="log-out-outline" size={20} color="#fff" />
                <Text style={styles.logoutButtonText}>Sair</Text>
            </TouchableOpacity>

        </ScrollView>
    );
};

export default UserProfile;
