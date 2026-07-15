import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  Keyboard,
  Linking,
} from "react-native";
import { useAuth } from "../Context/AuthContext";
import { db } from "../firebase/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { uploadToCloudinary } from "../components/Upload";
import MessageModal from "../components/MediaModal";
import MessageItem from "../components/MessagesItem";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function Privatechat({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { user, userProfile } = useAuth();
  const { uid } = route.params;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [otherUser, setOtherUser] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [modal, setModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isOwner, setIsOwner] = useState(false);

  const flatListRef = useRef();

  useEffect(() => {
    if (user && uid) setChatId([user.uid, uid].sort().join("_"));
  }, [user, uid]);

  useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, "privateChats"),
      where("chatId", "==", chatId),
      orderBy("timestamp", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    if (!uid) return;
    getDoc(doc(db, "users", uid)).then((snap) => {
      if (snap.exists()) setOtherUser(snap.data());
    });
  }, [uid]);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    });
    const hide = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    try {
      await addDoc(collection(db, "privateChats"), {
        message: input,
        chatId,
        uid: user.uid,
        auteur: userProfile?.prenom || "Utilisateur",
        participants: [user.uid, uid],
        messageType: "text",
        timestamp: serverTimestamp(),
      });
      setInput("");
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await deleteDoc(doc(db, "privateChats", docId));
      console.log("Message supprimé !");
    } catch (error) {
      console.log("Erreur lors de la suppression :", error);
    }
  };

  const Updatenotif = async (id, newText) => {
    if (!id || !newText) return;
    try {
      const notifRef = doc(db, "privateChats", id);
      await updateDoc(notifRef, { message: newText });
      setModal(false);
    } catch (error) {
      console.log("Erreur update:", error);
    }
  };

  const addToFavorites = async () => {
    if (!selectedMessage) return;
    try {
      const q = query(
        collection(db, "favorites"),
        where("userId", "==", user.uid),
        where("notificationId", "==", selectedMessage.id)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setModal(false);
        return;
      }
      await addDoc(collection(db, "favorites"), {
        userId: user.uid,
        notificationId: selectedMessage.id,
        message: selectedMessage.message || selectedMessage.mediaUrl,
        auteur: selectedMessage.auteur,
        photoURL: selectedMessage.photoURL || userProfile?.photoURL || "",
        createdAt: serverTimestamp(),
      });
      setModal(false);
    } catch (error) {
      console.log("Erreur favoris :", error);
    }
  };

  const sendPrivateMedia = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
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
      if (!mediaUrl) {
        alert("Erreur lors de l'upload du fichier.");
        return;
      }

      await addDoc(collection(db, "privateChats"), {
        chatId,
        uid: user.uid,
        auteur: userProfile?.prenom || "Utilisateur",
        participants: [user.uid, uid],
        messageType: asset.type === "video" ? "video" : "image",
        mediaUrl,
        message: "",
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      console.log("Erreur sendPrivateMedia :", err);
    }
  };

  const sendPrivateFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
      if (result.type !== "success") return;

      const fileUrl = await uploadToCloudinary(result.uri, "raw");

      await addDoc(collection(db, "privateChats"), {
        chatId,
        uid: user.uid,
        auteur: userProfile.prenom,
        participants: [user.uid, uid],
        messageType: "file",
        mediaUrl: fileUrl,
        fileName: result.name,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      console.log("Erreur sendPrivateFile :", err);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        {otherUser ? (
          <>
            {otherUser.photoURL && (
              <Image source={{ uri: otherUser.photoURL }} style={styles.avatar} />
            )}
            <Text style={styles.headerTitle}>
              {otherUser?.name || otherUser?.prenom || "Utilisateur"}
            </Text>
            {otherUser.number && (
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${otherUser.number}`)}
                style={{ marginLeft: "auto" }}
              >
                <Ionicons name="call-outline" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          </>
        ) : (
          <Text style={styles.headerTitle}>Discussion</Text>
        )}
      </View>

      {/* MESSAGES */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        inverted
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: keyboardHeight + 70, paddingTop: 10 }}
        style={{ flex: 1, paddingHorizontal: 20 }}
        renderItem={({ item }) => {
          const isMe = item.uid === user.uid;

          return (
            <MessageItem
              item={item}
              isMe={isMe}
              navigation={navigation}
              onLongPress={() => {
                setSelectedMessage(item);
                setIsOwner(isMe);
                setModal(true);
              }}
            />
          );
        }}
      />

      {/* MODAL D'ACTIONS */}
      {selectedMessage && (
        <MessageModal
          visible={modal}
          onClose={() => setModal(false)}
          selectedMessage={selectedMessage}
          isOwner={isOwner}
          addToFavorites={addToFavorites}
          Updatenotif={Updatenotif}
          handleDelete={handleDelete}
          user={user}
        />
      )}

      {/* BOTTOM INPUT */}
      <View
        style={[
          styles.bottomSheet,
          {
            marginBottom: keyboardHeight,
            paddingBottom: insets.bottom + 3,
          },
        ]}
      >
        <TouchableOpacity onPress={sendPrivateMedia} style={styles.iconBtn}>
          <Ionicons name="image" size={24} color="#0b525b" />
        </TouchableOpacity>

        <TouchableOpacity onPress={sendPrivateFile} style={styles.iconBtn}>
          <Ionicons name="attach" size={24} color="#0b525b" />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Écrire un message..."
          value={input}
          onChangeText={setInput}
          multiline
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />

        <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
          <Ionicons name="send" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f8" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#0b525b",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0b525b",
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    flexShrink: 1,
  },
  bottomSheet: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#dde4f5",
    backgroundColor: "#f9fbff",
  },
  iconBtn: {
    padding: 10,
    marginRight: 10,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    backgroundColor: "#fff",
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#0b525b",
    fontSize: 16,
    color: "#000",
  },
  sendBtn: {
    backgroundColor: "#0b525b",
    borderRadius: 25,
    padding: 12,
    marginLeft: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
