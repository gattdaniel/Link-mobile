// components/MessageOptionsModal.jsx

import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MessageOptionsModal({
  visible,
  onClose,
  author,
  message,
  isOwner = false,
  onFavorite,
  onCopy,
  onEdit,
  onDelete,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={styles.overlay}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.container}>
          {/* Petit indicateur */}
          <View style={styles.handle} />

          {/* Auteur */}
          <Text style={styles.author}>{author || "Utilisateur"}</Text>

          {/* Aperçu du message */}
          {!!message && (
            <Text style={styles.message} numberOfLines={3}>
              {message}
            </Text>
          )}

          {/* FAVORIS */}
          <TouchableOpacity style={styles.item} onPress={onFavorite}>
            <Ionicons name="star-outline" size={22} color="#FFB800" />
            <Text style={styles.itemText}>Ajouter aux favoris</Text>
          </TouchableOpacity>

          {/* COPIER */}
          <TouchableOpacity style={styles.item} onPress={onCopy}>
            <Ionicons name="copy-outline" size={22} color="#0b525b" />
            <Text style={styles.itemText}>Copier</Text>
          </TouchableOpacity>

          {/* UNIQUEMENT POUR LE PROPRIÉTAIRE */}
          {isOwner && (
            <>
              <TouchableOpacity style={styles.item} onPress={onEdit}>
                <Ionicons name="create-outline" size={22} color="#2D6CDF" />
                <Text style={styles.itemText}>Modifier</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.item} onPress={onDelete}>
                <Ionicons name="trash-outline" size={22} color="#E53935" />
                <Text style={[styles.itemText, { color: "#E53935" }]}>
                  Supprimer
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* ANNULER */}
          <TouchableOpacity style={styles.cancel} onPress={onClose}>
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 30,
  },

  handle: {
    width: 45,
    height: 5,
    borderRadius: 10,
    backgroundColor: "#DDD",
    alignSelf: "center",
    marginBottom: 18,
  },

  author: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0b525b",
  },

  message: {
    marginTop: 6,
    marginBottom: 20,
    color: "#666",
    lineHeight: 22,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
  },

  itemText: {
    marginLeft: 15,
    fontSize: 16,
    color: "#222",
    fontWeight: "500",
  },

  cancel: {
    marginTop: 15,
    backgroundColor: "#f3f5f8",
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 15,
  },

  cancelText: {
    fontWeight: "700",
    color: "#666",
    fontSize: 15,
  },
});
