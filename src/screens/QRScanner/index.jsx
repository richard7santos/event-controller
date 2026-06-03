import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { databases, DATABASE_ID, EVENTOS_COLLECTION_ID } from "../../services/appWriteConfig";
import Ionicons from "react-native-vector-icons/Ionicons";

const QRScanner = ({ route, navigation }) => {
  const { eventoId } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleBarcodeScanned = async ({ data }) => {
    if (scanned || processing) return;
    setScanned(true);
    setProcessing(true);

    try {
      const payload = JSON.parse(data);

      if (!payload.eventId || !payload.userId) {
        throw new Error("QR inválido");
      }

      if (payload.eventId !== eventoId) {
        Alert.alert(
          "QR Inválido",
          "Este QR Code não pertence a este evento.",
          [{ text: "Tentar novamente", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
        return;
      }

      const response = await databases.getDocument(
        DATABASE_ID,
        EVENTOS_COLLECTION_ID,
        eventoId
      );

      const participantes = (response.participantes || [])
        .map((p) => { try { return JSON.parse(p); } catch { return null; } })
        .filter(Boolean);

      const participante = participantes.find((p) => p.id === payload.userId);

      if (!participante) {
        Alert.alert(
          "Não inscrito",
          "Este participante não está inscrito no evento.",
          [{ text: "OK", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
        return;
      }

      if (participante.checkedIn) {
        Alert.alert(
          "Já registrado",
          `${participante.nome} já realizou check-in anteriormente.`,
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
        return;
      }

      const atualizados = participantes.map((p) =>
        p.id === payload.userId
          ? { ...p, checkedIn: true, checkinAt: new Date().toISOString() }
          : p
      );

      await databases.updateDocument(DATABASE_ID, EVENTOS_COLLECTION_ID, eventoId, {
        participantes: atualizados.map((p) => JSON.stringify(p)),
      });

      Alert.alert(
        "Check-in realizado!",
        `${participante.nome} foi marcado como presente.`,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      if (error.message === "QR inválido") {
        Alert.alert(
          "QR Inválido",
          "Este QR Code não é reconhecido pelo sistema.",
          [{ text: "Tentar novamente", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
      } else {
        Alert.alert(
          "Erro",
          "Não foi possível processar o check-in. Tente novamente.",
          [{ text: "Tentar novamente", onPress: () => { setScanned(false); setProcessing(false); } }]
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0F62AC" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={56} color="#0F62AC" />
        <Text style={styles.permissionText}>
          Precisamos de acesso à câmera para escanear QR Codes.
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Permitir câmera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      />

      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
          {processing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.scanHint}>
              Aponte a câmera para o QR Code do participante
            </Text>
          )}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const FRAME_SIZE = 220;
const CORNER_SIZE = 24;
const CORNER_THICKNESS = 4;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: "#f5f7fb",
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    color: "#333",
    marginVertical: 16,
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: "#0F62AC",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginTop: 8,
  },
  permissionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "column",
  },
  topOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  middleRow: {
    flexDirection: "row",
    height: FRAME_SIZE,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  scanFrame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
  },
  corner: {
    position: "absolute",
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: "#fff",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    paddingTop: 24,
    gap: 20,
  },
  scanHint: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 24,
  },
  cancelButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});

export default QRScanner;
