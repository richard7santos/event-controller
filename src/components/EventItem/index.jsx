import React from "react";
import { View, Text, Pressable, Image } from "react-native";
import { useNavigation } from '@react-navigation/native';
import { styles } from "./EventItem.style";
import { getFileUrl } from "../../services/appWriteConfig";

const EventItem = ({ evento }) => {
    const navigation = useNavigation();

    const handlePress = () => {
        navigation.navigate('EventDetail', { evento });
    };

    return (
        <Pressable onPress={handlePress} style={styles.container}>
            {evento.imagem ? (
                <Image
                    source={{ uri: getFileUrl(evento.imagem) }}
                    style={styles.image}
                    resizeMode="cover"
                />
            ) : null}
            <View style={styles.content}>
                <Text style={styles.title}>{evento.nome}</Text>
                <Text style={styles.detail}>Local: {evento.local || "Não informado"}</Text>
                <Text style={styles.detail}>Data: {evento.data}</Text>
                <Text style={styles.detail}>
                    Horário:{" "}
                    {evento.horaInicio && evento.horaFim
                        ? `${evento.horaInicio} às ${evento.horaFim}`
                        : "Não informado"}
                </Text>
                <Text style={styles.detail}>Vagas: {evento.lotacaoMaxima || "Não informado"}</Text>
            </View>
        </Pressable>
    );
};

export default EventItem;
