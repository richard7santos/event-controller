import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Button,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { MaskedTextInput } from "react-native-mask-text";
import { ID } from "appwrite";
import {
  databases,
  storage,
  DATABASE_ID,
  EVENTOS_COLLECTION_ID,
  EVENTOS_BUCKET_ID,
  getFileUrl,
} from "../../services/appWriteConfig";
import { useNavigation } from "@react-navigation/native";
import { AppContext } from "../../context/AppContext";

export default function CreateEvent() {
  const navigation = useNavigation();
  const { isAdmin } = useContext(AppContext);

  if (!isAdmin) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontSize: 18, color: "#cc0000", textAlign: "center" }}>
          Acesso restrito. Apenas administradores podem criar eventos.
        </Text>
      </View>
    );
  }

  const [nome, setNome] = useState("");
  const [local, setLocal] = useState("");
  const [endereco, setEndereco] = useState("");
  const [lotacaoMaxima, setLotacaoMaxima] = useState("");
  const [informacoesGerais, setInformacoesGerais] = useState("");
  const [participantes] = useState([]);
  const [imagemFileId, setImagemFileId] = useState(null);

  const [data, setData] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFim, setHoraFim] = useState("");

  const uploadImage = async (selected) => {
    const fileName = `evento_${Date.now()}.jpg`;
    let fileToUpload;

    if (Platform.OS === "web") {
      const response = await fetch(selected.uri);
      const blob = await response.blob();
      fileToUpload = new File([blob], fileName, { type: blob.type });
    } else {
      fileToUpload = {
        uri: selected.uri,
        type: "image/jpeg",
        name: fileName,
      };
    }

    const uploadedFile = await storage.createFile(
      EVENTOS_BUCKET_ID,
      ID.unique(),
      fileToUpload
    );

    setImagemFileId(uploadedFile.$id);
    Alert.alert("Sucesso", "Imagem enviada com sucesso!");
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) await uploadImage(result.assets[0]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível acessar a galeria.");
    }
  };

  const pickFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão negada", "Permita o acesso à câmera nas configurações do dispositivo.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) await uploadImage(result.assets[0]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível acessar a câmera.");
    }
  };

  const handlePickImage = () => {
    Alert.alert(
      "Adicionar Imagem",
      "Como deseja selecionar a imagem?",
      [
        { text: "Galeria", onPress: pickFromGallery },
        { text: "Câmera", onPress: pickFromCamera },
        { text: "Cancelar", style: "cancel" },
      ]
    );
  };

  const handleSaveEvent = async () => {
    if (!nome || !local || !endereco || !lotacaoMaxima || !data || !horaInicio) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios!");
      return;
    }

    try {
      const lotacaoInt = parseInt(lotacaoMaxima, 10);
      if (isNaN(lotacaoInt) || lotacaoInt <= 0) {
        Alert.alert("Erro", "Lotação deve ser número inteiro positivo.");
        return;
      }

      await databases.createDocument(
        DATABASE_ID,
        EVENTOS_COLLECTION_ID,
        ID.unique(),
        {
          nome,
          local,
          endereco,
          lotacaoMaxima: lotacaoInt,
          informacoesGerais,
          imagem: imagemFileId,
          participantes,
          data,
          horaInicio,
          horaFim,
        }
      );

      Alert.alert("Sucesso", "Evento criado com sucesso!");
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao salvar evento.");
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 20 }}>
        Criar Novo Evento
      </Text>

      <Text>Nome *</Text>
      <TextInput
        value={nome}
        onChangeText={setNome}
        placeholder="Digite o nome do evento"
        style={styles.input}
      />

      <Text>Local *</Text>
      <TextInput
        value={local}
        onChangeText={setLocal}
        placeholder="Local do evento"
        style={styles.input}
      />

      <Text>Endereço *</Text>
      <TextInput
        value={endereco}
        onChangeText={setEndereco}
        placeholder="Endereço completo"
        style={styles.input}
      />

      <Text>Data *</Text>
      <MaskedTextInput
        mask="99/99/9999"
        keyboardType="numeric"
        value={data}
        onChangeText={setData}
        placeholder="DD/MM/AAAA"
        style={styles.input}
      />

      <Text>Hora de Início *</Text>
      <MaskedTextInput
        mask="99:99"
        keyboardType="numeric"
        value={horaInicio}
        onChangeText={setHoraInicio}
        placeholder="HH:MM"
        style={styles.input}
      />

      <Text>Hora de Fim</Text>
      <MaskedTextInput
        mask="99:99"
        keyboardType="numeric"
        value={horaFim}
        onChangeText={setHoraFim}
        placeholder="HH:MM"
        style={styles.input}
      />

      <Text>Lotação Máxima *</Text>
      <TextInput
        value={lotacaoMaxima}
        onChangeText={(t) => setLotacaoMaxima(t.replace(/[^0-9]/g, ""))}
        placeholder="Número máximo de pessoas"
        keyboardType="numeric"
        style={styles.input}
      />

      <Text>Informações Gerais</Text>
      <TextInput
        value={informacoesGerais}
        onChangeText={setInformacoesGerais}
        placeholder="Descreva detalhes do evento"
        multiline
        style={[styles.input, { height: 80 }]}
      />

      {imagemFileId ? (
        <Image
          source={{ uri: getFileUrl(imagemFileId) }}
          style={{ width: "100%", height: 200, borderRadius: 10, marginBottom: 10 }}
        />
      ) : null}

      <TouchableOpacity onPress={handlePickImage} style={styles.imageButton}>
        <Text style={{ color: "#fff", textAlign: "center" }}>
          {imagemFileId ? "Alterar Imagem" : "Selecionar Imagem"}
        </Text>
      </TouchableOpacity>

      <Button title="Salvar Evento" onPress={handleSaveEvent} color="#28a745" />
    </ScrollView>
  );
}

const styles = {
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  imageButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
};
