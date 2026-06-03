import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f0f4f8",
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    // ── Header ──────────────────────────────────────────────────────────────
    header: {
        backgroundColor: "#0F62AC",
        paddingTop: 36,
        paddingBottom: 28,
        alignItems: "center",
    },
    avatarOuter: {
        width: 96,
        height: 96,
        marginBottom: 12,
    },
    avatarWrapper: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: "rgba(255,255,255,0.18)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
    },
    avatarImage: {
        width: 96,
        height: 96,
    },
    cameraOverlay: {
        position: "absolute",
        bottom: 2,
        right: 2,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#0a4a8a",
        borderWidth: 2,
        borderColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
    },
    headerName: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#fff",
        marginBottom: 8,
    },
    roleBadge: {
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderRadius: 20,
    },
    roleBadgeAdmin: {
        backgroundColor: "#e67e22",
    },
    roleBadgeUser: {
        backgroundColor: "rgba(255,255,255,0.22)",
    },
    roleBadgeText: {
        color: "#fff",
        fontSize: 13,
        fontWeight: "600",
        letterSpacing: 0.4,
    },

    // ── Sections ─────────────────────────────────────────────────────────────
    section: {
        marginHorizontal: 16,
        marginTop: 20,
        backgroundColor: "#fff",
        borderRadius: 12,
        overflow: "hidden",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.07,
        shadowRadius: 4,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: "700",
        color: "#0F62AC",
        letterSpacing: 1,
        textTransform: "uppercase",
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 6,
    },

    // ── Field rows ───────────────────────────────────────────────────────────
    fieldRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#e8e8e8",
    },
    fieldIcon: {
        marginRight: 12,
        width: 22,
        alignItems: "center",
    },
    fieldContent: {
        flex: 1,
    },
    fieldLabel: {
        fontSize: 11,
        color: "#999",
        marginBottom: 2,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    fieldValue: {
        fontSize: 15,
        color: "#1a1a2e",
    },
    fieldValueDisabled: {
        fontSize: 15,
        color: "#aaa",
    },
    fieldInput: {
        fontSize: 15,
        color: "#1a1a2e",
        borderBottomWidth: 1.5,
        borderBottomColor: "#0F62AC",
        paddingVertical: 2,
        paddingHorizontal: 0,
    },
    editActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },

    // ── Bottom buttons ───────────────────────────────────────────────────────
    adminButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0F62AC",
        marginHorizontal: 16,
        marginTop: 24,
        paddingVertical: 14,
        borderRadius: 10,
        gap: 8,
        elevation: 2,
    },
    adminButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#e74c3c",
        marginHorizontal: 16,
        marginTop: 10,
        marginBottom: 32,
        paddingVertical: 14,
        borderRadius: 10,
        gap: 8,
        elevation: 2,
    },
    logoutButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
});
