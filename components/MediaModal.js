import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import { Video } from "expo-av";

export default function MessageModal({
  visible,
  onClose,
  selectedMessage,
  addToFavorites,
  Updatenotif,
  handleDelete,
  isOwner,
}) {
  const [editedText, setEditedText] = useState("");

  // Pré-remplir le texte si c'est un message texte
  useEffect(() => {
    if (selectedMessage?.messageType === "text") {
      setEditedText(selectedMessage.message);
    } else {
      setEditedText(""); // si c'est une image/vidéo, pas de texte
    }
  }, [selectedMessage]);

  if (!selectedMessage) return null;

  const isMe = isOwner;

  const handleUpdatePress = () => {
    if (Updatenotif) {
      Updatenotif(selectedMessage.id, editedText); // passe id + texte
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Fermer */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onClose}
            style={styles.closeBtn}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          {/* Contenu */}
          {selectedMessage.messageType === "text" ||
          !selectedMessage.messageType ? (
            <TextInput
              value={editedText}
              onChangeText={setEditedText}
              style={styles.messageInput}
              multiline
            />
          ) : null}

          {selectedMessage.messageType === "image" &&
            selectedMessage.mediaUrl && (
              <Image
                source={{ uri: selectedMessage.mediaUrl }}
                style={styles.media}
              />
            )}

          {selectedMessage.messageType === "video" &&
            selectedMessage.mediaUrl && (
              <Video
                source={{ uri: selectedMessage.mediaUrl }}
                style={styles.media}
                useNativeControls
                resizeMode="contain"
                isLooping
              />
            )}

          {/* Boutons */}
          {!isMe && addToFavorites && (
            <TouchableOpacity style={styles.favButton} onPress={addToFavorites}>
              <Text style={styles.favText}>Ajouter aux favoris</Text>
            </TouchableOpacity>
          )}

          {/* Ajouter aux favoris - toujours visible
          {addToFavorites && (
            <TouchableOpacity style={styles.favButton} onPress={addToFavorites}>
              <Text style={styles.favText}>Ajouter aux favoris</Text>
            </TouchableOpacity>
          )} */}

          {/* Modifier - seulement si propriétaire et message texte */}
          {isMe && selectedMessage.messageType === "text" && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => Updatenotif(selectedMessage.id, editedText)}
            >
              <Text style={styles.editText}>Modifier</Text>
            </TouchableOpacity>
          )}

          {/* Supprimer - seulement si propriétaire */}
          {isMe && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => {
                handleDelete(selectedMessage.id);
                onClose();
              }}
            >
              <Text style={styles.deleteText}>Supprimer</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    width: "80%",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    right: 10,
    padding: 6,
  },
  closeText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  messageInput: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 10,
    width: "100%",
  },
  media: {
    width: 220,
    height: 220,
    borderRadius: 10,
    marginVertical: 10,
  },
  favButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: "#2D6CDF",
    marginBottom: 10,
    width: "100%",
    alignItems: "center",
  },
  favText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  editButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: "#FFD700",
    marginBottom: 10,
    width: "100%",
    alignItems: "center",
  },
  editText: { color: "#000", fontWeight: "600", fontSize: 16 },
  deleteButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: "#FF4C4C",
    width: "100%",
    alignItems: "center",
  },
  deleteText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
