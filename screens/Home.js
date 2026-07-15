import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Modal,
  Animated,
} from "react-native";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  addDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  getDocs,
  where,
  doc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../Context/AuthContext";
import MessageItem from "../components/MessagesItem";
import FloatingButton from "../components/FloatingButton";
import ComposeMessageModal from "../components/ComposeMessageModal";
import { sendMediaMessage } from "../components/Media";
import MessageOptionsModal from "../components/MessageOptionsModal";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";

// Helper — initiales
const getInitials = (name = "") =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

// Helper — couleur unique par nom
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

// Helper — format heure
// const formatTime = (timestamp) => {
//   if (!timestamp?.toDate) return "";
//   const date = timestamp.toDate();
//   const today = new Date();
//   if (date.toDateString() === today.toDateString()) {
//     return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//   }
//   const yesterday = new Date();
//   yesterday.setDate(today.getDate() - 1);
//   if (date.toDateString() === yesterday.toDateString()) return "Hier";
//   return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
// };

// Helper — label de date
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

export default function Home({ navigation }) {
  const { user, userProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [modal, setModal] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState("");
  const [selectedMessageText, setSelectedMessageText] = useState("");
  const [selectedOwnerUid, setSelectedOwnerUid] = useState(null);

  const [optionsVisible, setOptionsVisible] = useState(false);

  const [selectedMessage, setSelectedMessage] = useState(null);

  const [selectednotifid, setSelectednotifid] = useState(null);

  const [editVisible, setEditVisible] = useState(false);

  const [editMessage, setEditMessage] = useState("");

  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;

  // Animation search + titre
  const headerAnimTranslate = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -120],
    extrapolate: "clamp",
  });

  const headerAnimOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  useEffect(() => {
    const q = query(
      collection(db, "notifications"),
      orderBy("timestamp", "desc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setNotifications(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filtered = notifications.filter((item) => {
    const text = (item.message || "").toLowerCase();
    const author = (item.auteur || "").toLowerCase();
    const keyword = search.toLowerCase();

    return text.includes(keyword) || author.includes(keyword);
  });
  const handleSend = async () => {
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, "notifications"), {
        message: newMessage.trim(),
        auteur: user?.displayName || "Utilisateur",
        uid: user?.uid,
        photoURL: user?.photoURL || null,
        timestamp: serverTimestamp(),
        type: "global",
      });
      setNewMessage("");
      setModalVisible(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await deleteDoc(doc(db, "notifications", docId));

      Toast.show({
        type: "success",
        text1: "Suppression réussie",
        text2: "Le message a été supprimé.",
      });
      setModal(false);
    } catch (error) {
      console.error("Erreur suppression :", error);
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
      await updateDoc(doc(db, "notifications", selectednotifid), {
        message: selectedMessageText,
      });
      Toast.show({
        type: "success",
        text1: "Modification réussie",
        text2: "Le message a été mis à jour.",
      });
      setModal(false);
    } catch (error) {
      console.error("Erreur mise à jour :", error);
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
      console.error("Erreur ajout favoris :", error);
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible d'ajouter le message aux favoris.",
      });
    }
  };
  const renderItem = ({ item, index }) => {
    const isMe = item.uid === user.uid;

    const currentLabel = getDateLabel(item.timestamp);
    const prevItem = filtered[index + 1];
    const prevLabel = prevItem ? getDateLabel(prevItem.timestamp) : null;
    const showDate = currentLabel !== prevLabel;

    return (
      <View>
        {showDate && currentLabel && (
          <View style={styles.dateSeparator}>
            <View style={styles.dateLine} />
            <Text style={styles.dateLabel}>{currentLabel}</Text>
            <View style={styles.dateLine} />
          </View>
        )}

        <MessageItem
          item={item}
          isMe={isMe}
          navigation={navigation}
          variant="home"
          onLongPress={() => {
            setSelectedMessage(item);
            setSelectednotifid(item.id);
            setSelectedAuthor(item.auteur);
            setSelectedOwnerUid(item.uid);
            setSelectedMessageText(item.message || "");
            setEditMessage(item.message || "");
            setOptionsVisible(true);
          }}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0b525b" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>
            Bonjour, {user?.displayName?.split(" ")[0] || "Utilisateur"} 👋
          </Text>
          <Text style={styles.subGreeting}>Bienvenue sur Link</Text>
        </View>

        <View style={styles.rightContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Favorite")}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Ionicons name="heart" size={44} color="#e53935" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate("Profil")}
            style={{ marginLeft: 15 }}
            activeOpacity={0.7}
          >
            {user?.photoURL ? (
              <Image
                source={{ uri: user.photoURL }}
                style={styles.headerAvatar}
              />
            ) : (
              <View
                style={[
                  styles.headerAvatarFallback,
                  { backgroundColor: getColor(user?.displayName || "") },
                ]}
              >
                <Text style={styles.headerAvatarText}>
                  {getInitials(user?.displayName || "")}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* SEARCH + TITRE ANIMÉS */}
      <Animated.View
        style={{
          transform: [{ translateY: headerAnimTranslate }],
          opacity: headerAnimOpacity,
          zIndex: 10,
          backgroundColor: "#f0f4f8",
          position: "absolute",
          left: 0,
          right: 0,
          top: 140,
        }}
      >
        {/* BARRE DE RECHERCHE */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un message..."
            placeholderTextColor="#aaa"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={{ fontSize: 16, color: "#888" }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* TITRE + COMPTEUR */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Messages récents</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filtered.length}</Text>
          </View>
        </View>
      </Animated.View>

      {/* LISTE */}
      <Animated.FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Aucun message trouvé</Text>
          </View>
        }
      />

      <FloatingButton onPress={() => setModalVisible(true)} />
      <ComposeMessageModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Nouveau message"
        value={newMessage}
        onChangeText={setNewMessage}
        onSend={handleSend}
        sending={sending}
        onImage={() => {
          setModalVisible(false);
          sendMediaMessage({ user, userProfile });
        }}
        onFile={() => {
          setModalVisible(false);
          sendMediaMessage({ user, userProfile });
        }}
      />
      <MessageOptionsModal
        visible={optionsVisible}
        onClose={() => setOptionsVisible(false)}
        author={selectedAuthor}
        message={selectedMessageText}
        isOwner={selectedOwnerUid === user.uid}
        onFavorite={addToFavorites}
        onCopy={() => {
          setOptionsVisible(false);
        }}
        onEdit={() => {
          setOptionsVisible(false);

          setEditVisible(true);
        }}
        onDelete={() => {
          setOptionsVisible(false);

          handleDelete(selectednotifid);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f8" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f4f8",
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: "#0b525b",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },

  headerLeft: { flex: 1 },
  greeting: { color: "#fff", fontSize: 20, fontWeight: "700" },
  subGreeting: { color: "#fff", fontSize: 14, opacity: 0.8 },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    padding: 6,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  headerAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  headerAvatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  // RECHERCHE
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  searchIcon: { marginRight: 8, fontSize: 16 },
  searchInput: { flex: 1, fontSize: 14, color: "#333" },

  // SECTION
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1a1a2e" },
  countBadge: {
    backgroundColor: "#0b525b",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  // LISTE
  list: { paddingHorizontal: 12, paddingBottom: 100, paddingTop: 130 },

  // SÉPARATEUR DATE
  dateSeparator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    paddingHorizontal: 8,
  },
  dateLine: { flex: 1, height: 1, backgroundColor: "#dde4f5" },
  dateLabel: {
    fontSize: 11,
    color: "#888",
    backgroundColor: "#f0f4f8",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginHorizontal: 8,
    fontWeight: "500",
  },

  // MESSAGES
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 8,
    gap: 8,
  },
  messageRowOwn: { justifyContent: "flex-end" },
  messageRowOther: { justifyContent: "flex-start" },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  avatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  bubble: { maxWidth: "70%", padding: 10, borderRadius: 16 },
  bubbleOwn: { backgroundColor: "#0b525b", borderBottomRightRadius: 4 },
  bubbleOther: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  bubbleAuthor: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0b525b",
    marginBottom: 3,
  },
  bubbleMessage: { fontSize: 14, color: "#333", lineHeight: 20 },
  bubbleTime: { fontSize: 10, color: "#aaa", marginTop: 4, textAlign: "right" },
  mediaImage: { width: 180, height: 140, borderRadius: 10, marginBottom: 4 },

  // VIDE
  emptyContainer: { alignItems: "center", paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: "#aaa", fontWeight: "500" },

  // FAB
  fab: {
    position: "absolute",
    bottom: 15,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#0b525b",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#0b525b",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabText: { fontSize: 32, color: "#fff", fontWeight: "300", marginTop: -2 },

  // MODAL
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
  modalButtons: { flexDirection: "row", gap: 12 },
  modalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f0f4f8",
    alignItems: "center",
  },
  modalCancelText: { fontSize: 14, fontWeight: "600", color: "#666" },
  modalSend: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0b525b",
    alignItems: "center",
  },
  modalSendText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});
