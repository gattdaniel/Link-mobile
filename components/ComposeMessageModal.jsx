import React from "react";
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ComposeMessageModal({
  visible,
  onClose,
  title = "Nouveau message",
  value,
  onChangeText,
  onImage,
  onFile,
  onSend,
  sending = false,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ width: "100%" }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            style={styles.modalContent}
          >
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={styles.mediaRow}>
              {onFile && (
                <TouchableOpacity onPress={onFile} style={styles.iconBtn}>
                  <Ionicons name="attach" size={24} color="#0b525b" />
                </TouchableOpacity>
              )}

              {onImage && (
                <TouchableOpacity onPress={onImage} style={styles.iconBtn}>
                  <Ionicons name="image" size={24} color="#0b525b" />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Écris ton message..."
              placeholderTextColor="#aaa"
              value={value}
              onChangeText={onChangeText}
              multiline
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalSend, sending && { opacity: 0.6 }]}
                disabled={sending}
                onPress={onSend}
              >
                <Text style={styles.modalSendText}>
                  {sending ? "Envoi..." : "Envoyer"}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a2e",
    marginBottom: 16,
  },

  mediaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#f0f4f8",
    justifyContent: "center",
    alignItems: "center",
  },

  modalInput: {
    backgroundColor: "#f0f4f8",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#333",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 16,
  },

  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },

  modalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f0f4f8",
    alignItems: "center",
  },

  modalCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },

  modalSend: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0b525b",
    alignItems: "center",
  },

  modalSendText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
});
