import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  TouchableOpacity,
  Platform,
  Modal,
  Dimensions,
  Linking,
} from "react-native";
import { db } from "../firebase/firebase";
import { useAuth } from "../Context/AuthContext";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import Spinner from "../components/Spinner";
import FloatingButton from "../components/FloatingButton";
import * as ImagePicker from "expo-image-picker";
import { uploadToCloudinary } from "../components/Upload";
import * as DocumentPicker from "expo-document-picker";
import ComposeMessageModal from "../components/ComposeMessageModal";
import MessageItem from "../components/MessagesItem";
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
import Toast from "react-native-toast-message";
import MessageOptionsModal from "../components/MessageOptionsModal";

export default function Department({ navigation }) {
  const [input, setInput] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(false);
  const [selectedMessageText, setSelectedMessageText] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("");
  const [selectedOwnerUid, setSelectedOwnerUid] = useState(null);
  const [selectednotifid, setSelectednotifid] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [editMessage, setEditMessage] = useState("");

  const { userProfile, user } = useAuth();
  const userDept = userProfile?.departement;

  useEffect(() => {
    if (!userDept) return;

    const q = query(
      collection(db, "departmentChats"),
      where("type", "==", "department"),
      where("deptId", "in", [userDept, "default", null]),
      orderBy("timestamp", "desc"),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotifications(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userDept]);

  const handleAddNotification = async () => {
    console.log("======= ENVOI =======");
    console.log("input :", input);
    console.log("userDept :", userDept);
    console.log("user :", user);
    console.log("userProfile :", userProfile);

    if (input.trim() === "") return;
    await addDoc(collection(db, "departmentChats"), {
      message: input,
      auteur: userProfile.name,
      type: "department",
      uid: user.uid,
      deptId: userDept,
      messageType: "text",
      timestamp: serverTimestamp(),
    });
    setInput("");
    setModalVisible(false);
  };

  const sendDepartmentMedia = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        alert("Autorise l'accès à la galerie");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 0.7,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const mediaUrl = await uploadToCloudinary(asset.uri, asset.type);

      await addDoc(collection(db, "departmentChats"), {
        type: "department",
        messageType: asset.type === "video" ? "video" : "image",
        mediaUrl,
        auteur: userProfile.name,
        uid: user.uid,
        deptId: userDept,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      console.log("Erreur sendDepartmentMedia :", err);
    }
  };

  const sendDepartmentFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
      if (result.type !== "success") return;

      const fileUrl = await uploadToCloudinary(result.uri, "raw");

      await addDoc(collection(db, "departmentChats"), {
        type: "department",
        messageType: "file",
        mediaUrl: fileUrl,
        fileName: result.name,
        auteur: userProfile.name,
        uid: user.uid,
        deptId: userDept,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      console.log("Erreur sendDepartmentFile :", err);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    return timestamp.toDate().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = async (docId) => {
    try {
      await deleteDoc(doc(db, "departmentChats", docId));

      Toast.show({
        type: "success",
        text1: "Suppression réussie",
        text2: "Le message a été supprimé.",
      });

      setModal(false);
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);

      Toast.show({
        type: "error",
        text1: "Échec de la suppression",
        text2: "Impossible de supprimer ce message.",
      });
    }
  };

  const Updatenotif = async () => {
    if (!selectednotifid) return;

    try {
      await updateDoc(doc(db, "departmentChats", selectednotifid), {
        message: selectedMessageText,
      });

      Toast.show({
        type: "success",
        text1: "Modification réussie",
        text2: "Le message a été mis à jour.",
      });

      setModal(false);
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);

      Toast.show({
        type: "error",
        text1: "Échec de la modification",
        text2: "Impossible de modifier le message.",
      });
    }
  };

  const addToFavorites = async () => {
    if (!selectednotifid) return;

    try {
      const q = query(
        collection(db, "favorites"),
        where("userId", "==", user.uid),
        where("notificationId", "==", selectednotifid),
      );

      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        Toast.show({
          type: "info",
          text1: "Déjà ajouté",
          text2: "Ce message est déjà dans vos favoris.",
        });

        setModal(false);
        return;
      }

      await addDoc(collection(db, "favorites"), {
        userId: user.uid,
        notificationId: selectednotifid,
        message: selectedMessageText,
        auteur: selectedAuthor,
        createdAt: serverTimestamp(),
      });

      Toast.show({
        type: "success",
        text1: "Favori ajouté",
        text2: "Le message a été ajouté aux favoris.",
      });

      setModal(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout aux favoris :", error);

      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible d'ajouter le message aux favoris.",
      });
    }
  };
  const getColor = (name = "") => {
    const colors = [
      "#0b525b",
      "#e17055",
      "#6c5ce7",
      "#00b894",
      "#fd79a8",
      "#0984e3",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  const getDateLabel = (timestamp) => {
    if (!timestamp?.toDate) return "";
    const date = timestamp.toDate();
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return "Aujourd'hui";
    if (date.toDateString() === yesterday.toDateString()) return "Hier";
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View
        style={{
          backgroundColor: "#0b525b",
          paddingTop: 50,
          paddingBottom: 20,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          marginBottom: 8,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
          {userDept || "Département"}
        </Text>
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {loading ? (
          <Spinner />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            inverted
            renderItem={({ item, index }) => {
              const isMe = item.uid === user.uid;
              const currentLabel = getDateLabel(item.timestamp);
              const prevItem = notifications[index + 1];
              const prevLabel = prevItem
                ? getDateLabel(prevItem.timestamp)
                : null;
              const showDate = currentLabel !== prevLabel;

              return (
                <View>
                  {/* SÉPARATEUR DE DATE */}
                  {showDate && currentLabel ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginVertical: 10,
                        paddingHorizontal: 8,
                      }}
                    >
                      <View
                        style={{
                          flex: 1,
                          height: 1,
                          backgroundColor: "#dde4f5",
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          color: "#888",
                          paddingHorizontal: 10,
                          paddingVertical: 3,
                          borderRadius: 10,
                          marginHorizontal: 8,
                        }}
                      >
                        {currentLabel}
                      </Text>
                      <View
                        style={{
                          flex: 1,
                          height: 1,
                          backgroundColor: "#dde4f5",
                        }}
                      />
                    </View>
                  ) : null}

                  {/* MESSAGE */}
                  <MessageItem
                    item={item}
                    isMe={isMe}
                    navigation={navigation}
                    variant="department"
                    onLongPress={() => {
                      setSelectedMessage(item);
                      setSelectednotifid(item.id);
                      setSelectedAuthor(item.auteur || "");
                      setSelectedOwnerUid(item.uid);
                      setSelectedMessageText(item.message || "");
                      setEditMessage(item.message || "");
                      setOptionsVisible(true);
                    }}
                  />
                </View>
              );
            }}
          />
        )}

        {
          <ComposeMessageModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            value={input}
            onChangeText={setInput}
            onFile={sendDepartmentFile}
            onImage={sendDepartmentMedia}
            onSend={handleAddNotification}
          />
        }
      </KeyboardAvoidingView>
      <FloatingButton onPress={() => setModalVisible(true)} />
      <Modal
        visible={modal}
        transparent
        animationType="slide"
        onRequestClose={() => setModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Modifier le message</Text>

            <TextInput
              style={styles.modalMessageInput}
              multiline
              value={selectedMessageText}
              onChangeText={setSelectedMessageText}
              placeholder="Modifier votre message"
              placeholderTextColor="#aaa"
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModal(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={Updatenotif}
              >
                <Text style={styles.modalButtonText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <MessageOptionsModal
        visible={optionsVisible}
        onClose={() => setOptionsVisible(false)}
        author={selectedAuthor}
        message={selectedMessageText}
        isOwner={selectedOwnerUid === user?.uid}
        onFavorite={addToFavorites}
        onCopy={() => {
          setOptionsVisible(false);
        }}
        onEdit={() => {
          setEditMessage(selectedMessageText);
          setEditVisible(true);
          setOptionsVisible(false);
        }}
        onDelete={() => {
          handleDelete(selectednotifid);
          setOptionsVisible(false);
        }}
      />
      s
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f8" },
  containmessage: {
    width: screenWidth * 0.75,
    margin: 5,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  bottomSheet: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 10,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#f0f4f8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 25,
    marginHorizontal: 10,
    paddingHorizontal: 12,
    maxHeight: 100,
  },
  send: { backgroundColor: "#2D6CDF", padding: 12, borderRadius: 25 },
  image: {
    width: screenWidth * 0.6,
    height: screenWidth * 0.6,
    borderRadius: 10,
    marginTop: 5,
  },
  video: {
    width: screenWidth * 0.65,
    height: screenWidth * 0.5,
    borderRadius: 10,
  },
  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 25,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0b525b",
    marginBottom: 15,
    textAlign: "center",
  },

  modalMessageInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 16,
    color: "#333",
    marginBottom: 20,
    minHeight: 80,
    textAlignVertical: "top",
  },

  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  cancelButton: {
    backgroundColor: "#ccc",
    marginRight: 10,
  },

  saveButton: {
    backgroundColor: "#0b525b",
  },

  modalButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  cancelButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
