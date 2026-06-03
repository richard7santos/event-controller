import * as FileSystem from "expo-file-system";
import { ID } from "appwrite";
import { account, APPWRITE_ENDPOINT, APPWRITE_PROJECT } from "../services/appWriteConfig";

/**
 * Faz upload de um arquivo local para o Appwrite Storage usando
 * FileSystem.uploadAsync do Expo (upload nativo multipart, sem fetch/FormData).
 *
 * Por que não usar o Appwrite SDK para upload?
 *   - O SDK exige `file instanceof File`
 *   - Criar um File no RN exige um Blob, mas Blob não aceita ArrayBuffer
 *   - fetch + FormData falha na New Architecture (Bridgeless) do RN 0.76+
 *   - XMLHttpRequest com responseType='blob' gera um Blob que o SDK não
 *     consegue serializar via fetch no modo Bridgeless
 *
 * Solução: FileSystem.uploadAsync faz o multipart nativo (sem JS FormData)
 * e JWT autentica a requisição sem depender de cookies gerenciados pelo SDK.
 *
 * @param {string} uri       - URI local da imagem (file:// ou content://)
 * @param {string} bucketId  - ID do bucket no Appwrite
 * @param {string} mimeType  - MIME type do arquivo (default: image/jpeg)
 * @returns {Promise<string>} - $id do arquivo criado no Appwrite
 */
export const uploadToAppwrite = async (uri, bucketId, mimeType = "image/jpeg") => {
    const jwt = await account.createJWT();
    const fileId = ID.unique();
    const url = `${APPWRITE_ENDPOINT}/storage/buckets/${bucketId}/files`;

    const result = await FileSystem.uploadAsync(url, uri, {
        httpMethod: "POST",
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: "file",
        mimeType,
        headers: {
            "X-Appwrite-Project": APPWRITE_PROJECT,
            "X-Appwrite-JWT": jwt.jwt,
        },
        parameters: { fileId },
    });

    if (result.status < 200 || result.status >= 300) {
        const body = JSON.parse(result.body || "{}");
        throw new Error(body?.message ?? `HTTP ${result.status}`);
    }

    return JSON.parse(result.body).$id;
};
