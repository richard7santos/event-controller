import React, { useEffect, useState, useContext } from "react";
import {
    View,
    Text,
    ScrollView,
    ActivityIndicator,
    Alert,
    Image,
    TouchableOpacity,
} from "react-native";
import { databases, DATABASE_ID, EVENTOS_COLLECTION_ID, getFileUrl } from "../../services/appWriteConfig";
import { styles } from "./EventDetail.styles";
import { AppContext } from "../../context/AppContext";
import ModalConfirmation from "../../components/ModalConfirmation";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";

const EventDetail = ({ route }) => {
    const navigation = useNavigation();
    const { user, isAdmin, userProfile } = useContext(AppContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isParticipant, setIsParticipant] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [actionType, setActionType] = useState(null);

    const eventId = route.params.evento.id;

    useEffect(() => {
        fetchEvent();
    }, []);

    const fetchEvent = async () => {
        try {
            const response = await databases.getDocument(
                DATABASE_ID,
                EVENTOS_COLLECTION_ID,
                eventId
            );

            const participantes = (response.participantes || []).map((p) => {
                try {
                    return JSON.parse(p);
                } catch {
                    return null;
                }
            }).filter(Boolean);

            setEvent({ ...response, participantes });

            const jaInscrito = participantes.some((p) => p.id === user.$id);
            setIsParticipant(jaInscrito);
        } catch (error) {
            console.error("Erro ao buscar evento:", error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleInscricao = async () => {
        try {
            const novoParticipante = {
                id: user.$id,
                nome: userProfile.name || "Usuário",
                checkedIn: false,
                checkinAt: null,
            };

            const todosParticipantes = [
                ...(event.participantes || []),
                novoParticipante,
            ];

            await databases.updateDocument(DATABASE_ID, EVENTOS_COLLECTION_ID, eventId, {
                participantes: todosParticipantes.map((p) => JSON.stringify(p)),
            });

            Alert.alert("Sucesso", "Inscrição realizada com sucesso!");
            setIsParticipant(true);
            fetchEvent();
        } catch (error) {
            console.error("Erro ao inscrever:", error.message);
            Alert.alert("Erro", "Não foi possível se inscrever.");
        }
    };

    const handleCancelarInscricao = async () => {
        try {
            const participantesAtualizados = (event.participantes || []).filter(
                (p) => p.id !== user.$id
            );

            await databases.updateDocument(DATABASE_ID, EVENTOS_COLLECTION_ID, eventId, {
                participantes: participantesAtualizados.map((p) => JSON.stringify(p)),
            });

            Alert.alert("Cancelado", "Inscrição cancelada.");
            setIsParticipant(false);
            fetchEvent();
        } catch (error) {
            console.error("Erro ao cancelar inscrição:", error.message);
            Alert.alert("Erro", "Não foi possível cancelar a inscrição.");
        }
    };

    const handleOpenModal = (type) => {
        setActionType(type);
        setModalVisible(true);
    };

    const handleConfirmAction = () => {
        if (actionType === "inscrever") {
            handleInscricao();
        } else if (actionType === "cancelar") {
            handleCancelarInscricao();
        }
        setModalVisible(false);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#003366" />
            </View>
        );
    }

    if (!event) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Evento não encontrado.</Text>
            </View>
        );
    }

    const vagasDisponiveis =
        event.lotacaoMaxima - (event.participantes?.length || 0);

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{event.nome}</Text>

            {event.imagem ? (
                <Image
                    source={{ uri: getFileUrl(event.imagem) }}
                    style={{ width: "100%", height: 220, borderRadius: 10, marginBottom: 16 }}
                    resizeMode="cover"
                />
            ) : null}

            <Text style={styles.label}>Data:</Text>
            <Text style={styles.text}>{event.data}</Text>

            <Text style={styles.label}>Horário:</Text>
            <Text style={styles.text}>
                {event.horaInicio && event.horaFim
                    ? `${event.horaInicio} às ${event.horaFim}`
                    : event.horaInicio
                        ? `${event.horaInicio}`
                        : "Não informado"}
            </Text>

            <Text style={styles.label}>Local:</Text>
            <Text style={styles.text}>{event.local || "Não informado"}</Text>

            <Text style={styles.label}>Endereço:</Text>
            <Text style={styles.text}>{event.endereco || "Não informado"}</Text>

            <Text style={styles.label}>Lotação Máxima:</Text>
            <Text style={styles.text}>{event.lotacaoMaxima}</Text>

            <Text style={styles.label}>Vagas Disponíveis:</Text>
            <Text style={styles.text}>{vagasDisponiveis}</Text>

            <Text style={styles.label}>Informações Gerais:</Text>
            <Text style={styles.text}>
                {event.informacoesGerais || "Não informado"}
            </Text>

            {!isAdmin && (
                <View style={{ marginTop: 20, gap: 12 }}>
                    {isParticipant ? (
                        <>
                            <TouchableOpacity
                                style={qrButtonStyle}
                                onPress={() =>
                                    navigation.navigate("EventQRCode", {
                                        eventoId: eventId,
                                        eventoNome: event.nome,
                                        eventoData: event.data,
                                        userId: user.$id,
                                    })
                                }
                            >
                                <Ionicons name="qr-code-outline" size={20} color="#fff" />
                                <Text style={qrButtonTextStyle}>Ver meu QR Code</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={cancelButtonStyle}
                                onPress={() => handleOpenModal("cancelar")}
                            >
                                <Text style={cancelButtonTextStyle}>Cancelar Inscrição</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <TouchableOpacity
                            style={[inscricaoButtonStyle, vagasDisponiveis <= 0 && disabledButtonStyle]}
                            onPress={() => handleOpenModal("inscrever")}
                            disabled={vagasDisponiveis <= 0}
                        >
                            <Text style={inscricaoButtonTextStyle}>
                                {vagasDisponiveis <= 0 ? "Evento Lotado" : "Inscrever-se"}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {isAdmin && (
                <TouchableOpacity
                    style={adminButtonStyle}
                    onPress={() => navigation.navigate("EventAdmin", { evento: event })}
                >
                    <Text style={adminButtonTextStyle}>Administrar Evento</Text>
                </TouchableOpacity>
            )}

            <ModalConfirmation
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onConfirm={handleConfirmAction}
                message={
                    actionType === "inscrever"
                        ? "Deseja confirmar sua inscrição neste evento?"
                        : "Deseja cancelar sua inscrição neste evento?"
                }
            />
        </ScrollView>
    );
};

const qrButtonStyle = {
    backgroundColor: "#0F62AC",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
};
const qrButtonTextStyle = { color: "#fff", fontSize: 15, fontWeight: "bold" };

const inscricaoButtonStyle = {
    backgroundColor: "#0F62AC",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
};
const inscricaoButtonTextStyle = { color: "#fff", fontSize: 15, fontWeight: "bold" };

const disabledButtonStyle = { backgroundColor: "#aaa" };

const cancelButtonStyle = {
    borderWidth: 1.5,
    borderColor: "#cc0000",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
};
const cancelButtonTextStyle = { color: "#cc0000", fontSize: 15, fontWeight: "600" };

const adminButtonStyle = {
    backgroundColor: "#0F62AC",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
};
const adminButtonTextStyle = { color: "#fff", fontSize: 16, fontWeight: "bold" };

export default EventDetail;
