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

const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { client, APPWRITE_ENDPOINT, APPWRITE_PROJECT };
