import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import Ionicons from "react-native-vector-icons/Ionicons";

const EventQRCode = ({ route, navigation }) => {
  const { eventoId, eventoNome, eventoData, userId } = route.params;

  const qrData = JSON.stringify({ eventId: eventoId, userId });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Ionicons name="ticket-outline" size={32} color="#0F62AC" />
        <Text style={styles.title}>{eventoNome}</Text>
        {eventoData ? (
          <Text style={styles.date}>{eventoData}</Text>
        ) : null}
      </View>

      <View style={styles.qrContainer}>
        <QRCode value={qrData} size={240} color="#0F62AC" />
      </View>

      <Text style={styles.instruction}>
        Apresente este QR Code na entrada do evento para registrar sua presença.
      </Text>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Voltar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f5f7fb",
    alignItems: "center",
    padding: 24,
  },
  card: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "100%",
    marginBottom: 32,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a2e",
    marginTop: 8,
    textAlign: "center",
  },
  date: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  qrContainer: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    marginBottom: 24,
  },
  instruction: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  backButton: {
    backgroundColor: "#0F62AC",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default EventQRCode;
