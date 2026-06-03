import { Client, Account, Databases, Storage } from "appwrite";

const APPWRITE_ENDPOINT =
    process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? "https://appwrite.cintespbr.org/v1";

const APPWRITE_PROJECT =
    process.env.EXPO_PUBLIC_APPWRITE_PROJECT ?? "68f6d14f003a3e2ceea0";

export const DATABASE_ID =
    process.env.EXPO_PUBLIC_DATABASE_ID ?? "68fe300d00286f2ad20a";

export const USUARIOS_COLLECTION_ID =
    process.env.EXPO_PUBLIC_USUARIOS_COLLECTION_ID ?? "68fe41620009211f1022";

export const EVENTOS_COLLECTION_ID =
    process.env.EXPO_PUBLIC_EVENTOS_COLLECTION_ID ?? "eventos";

export const EVENTOS_BUCKET_ID =
    process.env.EXPO_PUBLIC_EVENTOS_BUCKET_ID ?? "eventos";

export const USUARIOS_BUCKET_ID =
    process.env.EXPO_PUBLIC_USUARIOS_BUCKET_ID ?? "usuarios";

const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { client, APPWRITE_ENDPOINT, APPWRITE_PROJECT };

/**
 * Constrói a URL pública de um arquivo do Storage usando o endpoint atual.
 * Aceita tanto um fileId puro quanto uma URL completa antiga (retrocompatível).
 */
export const getFileUrl = (fileIdOrUrl, bucketId = EVENTOS_BUCKET_ID) => {
    if (!fileIdOrUrl) return null;
    // Se é uma URL completa (dado antigo), extrai o fileId e reconstrói com endpoint atual
    if (fileIdOrUrl.includes('/files/')) {
        const match = fileIdOrUrl.match(/\/files\/([^\/\?]+)/);
        if (match) {
            return `${APPWRITE_ENDPOINT}/storage/buckets/${bucketId}/files/${match[1]}/view?project=${APPWRITE_PROJECT}`;
        }
    }
    // Se é só o fileId
    return `${APPWRITE_ENDPOINT}/storage/buckets/${bucketId}/files/${fileIdOrUrl}/view?project=${APPWRITE_PROJECT}`;
};
