import React, { useState, useCallback, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { databases, DATABASE_ID, EVENTOS_COLLECTION_ID } from "../../services/appWriteConfig";
import { styles } from "./EventAdminStyle";
import Ionicons from "react-native-vector-icons/Ionicons";
import { AppContext } from "../../context/AppContext";

const EventAdmin = ({ route, navigation }) => {
  const { isAdmin } = useContext(AppContext);
  const { evento } = route.params;
  const eventoId = evento.$id || evento.id;

  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (isAdmin) fetchParticipants();
    }, [isAdmin])
  );

  const fetchParticipants = async () => {
    setLoading(true);
    try {
      const response = await databases.getDocument(
        DATABASE_ID,
        EVENTOS_COLLECTION_ID,
        eventoId
      );

      const parsed = (response.participantes || [])
        .map((p) => {
          try {
            const obj = JSON.parse(p);
            return {
              id: obj.id,
              nome: obj.nome || "Usuário",
              checkedIn: obj.checkedIn || false,
              checkinAt: obj.checkinAt || null,
            };
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      setParticipants(parsed);
    } catch (error) {
      console.error("Erro ao buscar participantes:", error.message);
      Alert.alert("Erro", "Não foi possível carregar os participantes.");
    } finally {
      setLoading(false);
    }
  };

  const persistParticipants = async (updated) => {
    await databases.updateDocument(DATABASE_ID, EVENTOS_COLLECTION_ID, eventoId, {
      participantes: updated.map((p) => JSON.stringify(p)),
    });
  };

  const toggleCheckin = async (participantId) => {
    const current = participants.find((p) => p.id === participantId);
    const nowCheckedIn = !current.checkedIn;

    const updated = participants.map((p) =>
      p.id === participantId
        ? { ...p, checkedIn: nowCheckedIn, checkinAt: nowCheckedIn ? new Date().toISOString() : null }
        : p
    );

    setParticipants(updated);

    try {
      await persistParticipants(updated);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar o check-in.");
      setParticipants(participants);
    }
  };

  const removeParticipant = (participantId, nome) => {
    Alert.alert(
      "Remover participante",
      `Deseja remover ${nome} deste evento?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            const updated = participants.filter((p) => p.id !== participantId);
            setParticipants(updated);
            try {
              await persistParticipants(updated);
            } catch (error) {
              Alert.alert("Erro", "Não foi possível remover o participante.");
              fetchParticipants();
            }
          },
        },
      ]
    );
  };

  if (!isAdmin) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontSize: 18, color: "#cc0000", textAlign: "center" }}>
          Acesso restrito. Apenas administradores podem gerenciar eventos.
        </Text>
      </View>
    );
  }

  const presentes = participants.filter((p) => p.checkedIn).length;

  const renderItem = ({ item }) => (
    <View style={[styles.participantCard, item.checkedIn && styles.participantCardChecked]}>
      <View style={styles.participantInfo}>
        <Text style={styles.participantName}>{item.nome}</Text>
        <View style={styles.statusRow}>
          <Ionicons
            name={item.checkedIn ? "checkmark-circle" : "time-outline"}
            size={16}
            color={item.checkedIn ? "#2ecc71" : "#aaa"}
          />
          <Text style={[styles.participantStatus, item.checkedIn && styles.statusPresente]}>
            {item.checkedIn ? "Presente" : "Aguardando"}
          </Text>
        </View>
        {item.checkedIn && item.checkinAt ? (
          <Text style={styles.checkinTime}>
            {new Date(item.checkinAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => toggleCheckin(item.id)}
          style={styles.actionButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={item.checkedIn ? "checkmark-circle" : "checkmark-circle-outline"}
            size={30}
            color={item.checkedIn ? "#2ecc71" : "#bbb"}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => removeParticipant(item.id, item.nome)}
          style={styles.actionButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="trash-outline" size={28} color="#e74c3c" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator style={{ marginTop: 20 }} size="large" color="#0F62AC" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {presentes}/{participants.length} presentes
        </Text>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate("QRScanner", { eventoId })}
        >
          <Ionicons name="qr-code-outline" size={20} color="#fff" />
          <Text style={styles.scanButtonText}>Escanear QR</Text>
        </TouchableOpacity>
      </View>

      {participants.length === 0 ? (
        <Text style={styles.empty}>Nenhum participante inscrito.</Text>
      ) : (
        <FlatList
          data={participants}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 32 }}
        />
      )}
    </View>
  );
};

export default EventAdmin;
