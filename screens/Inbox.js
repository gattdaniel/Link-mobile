import {
  collection,
  onSnapshot,
  query,
  where,
  getDoc,
  doc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Text,
  FlatList,
  Dimensions,
} from "react-native";
import { db } from "../firebase/firebase";
import { useAuth } from "../Context/AuthContext";
import Spinner from "../components/Spinner";
import { getColor, getInitials } from "../components/MessagesItem";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Inbox({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "privateChats"),
      where("participants", "array-contains", user.uid),
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const raw = snapshot.docs.map((doc) => doc.data());
      const uniqueUsers = new Map();

      for (const msg of raw) {
        const otherUID = msg.participants.find((uid) => uid !== user.uid);

        if (
          otherUID &&
          (!uniqueUsers.has(otherUID) ||
            msg.timestamp?.toMillis() >
              (uniqueUsers.get(otherUID)?.timestamp?.toMillis() || 0))
        ) {
          const userDoc = await getDoc(doc(db, "users", otherUID));
          const userData = userDoc.exists()
            ? userDoc.data()
            : { displayName: "Nom inconnu" };

          const displayName =
            userData.displayName || userData.name || "Nom inconnu";

          const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
            displayName,
          )}&background=127f8a&color=ffffff&bold=true&length=2&rounded=true&size=64&font-size=0.5`;

          uniqueUsers.set(otherUID, {
            to: otherUID,
            displayName,
            photoURL: userData.photoURL || fallbackAvatar,
            timestamp: msg.timestamp,
            lastMessage: msg.message,
          });
        }
      }

      setConversations(Array.from(uniqueUsers.values()));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Tri décroissant par timestamp (plus récent en premier)
  const sortedConversations = conversations.sort((a, b) => {
    if (!a.timestamp || !b.timestamp) return 0;
    return b.timestamp.toMillis() - a.timestamp.toMillis();
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={{
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 12,
        marginBottom: 10,
        marginHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      }}
      onPress={() => navigation.navigate("Privatechat", { uid: item.to })}
      activeOpacity={0.7}
    >
      {/* AVATAR + POINT STATUT */}
      <View style={{ position: "relative" }}>
        {item.photoURL ? (
          <Image
            source={{ uri: item.photoURL }}
            style={{ width: 50, height: 50, borderRadius: 25 }}
          />
        ) : (
          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: getColor(item.displayName || ""),
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
              {getInitials(item.displayName || "")}
            </Text>
          </View>
        )}
        {/* Point statut */}
        <View
          style={{
            position: "absolute",
            bottom: 1,
            right: 1,
            width: 13,
            height: 13,
            borderRadius: 7,
            backgroundColor: item.online ? "#00c6a0" : "#aaa",
            borderWidth: 2,
            borderColor: "#fff",
          }}
        />
      </View>

      {/* INFOS */}
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{ fontSize: 15, fontWeight: "700", color: "#1a1a2e" }}
            numberOfLines={1}
          >
            {item?.displayName || "Utilisateur"}
          </Text>
          <Text style={{ fontSize: 11, color: "#aaa" }}>
            {item.timestamp ? formatDate(item.timestamp) : ""}
          </Text>
        </View>
        <Text
          style={{ fontSize: 13, color: "#888", marginTop: 3 }}
          numberOfLines={1}
        >
          {item.lastMessage || "Aucun message"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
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
        <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}>
          💬 Messages privés
        </Text>
        <Text
          style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 2 }}
        >
          {conversations.length} conversation
          {conversations.length > 1 ? "s" : ""}
        </Text>
      </View>

      <View style={styles.contentContainer}>
        {loading ? (
          <Spinner />
        ) : sortedConversations.length === 0 ? (
          <Text style={styles.emptyText}>
            Aucune discussion pour le moment.
          </Text>
        ) : (
          <FlatList
            data={sortedConversations}
            keyExtractor={(item) => item.to}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 10 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f8" },
  headerBackground: {
    flex: 1,
    backgroundColor: "#0b525b",
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: "hidden",
  },
  topImageContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  topImage: {
    width: "100%",
    height: "100%",
  },
  loadingImageContainer: {
    position: "absolute",
    top: screenHeight * 0.02,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  loadingImage: {
    width: screenWidth * 0.45,
    height: screenWidth * 0.45,
  },
  contentContainer: {
    flex: 4,
    backgroundColor: "#f0f4f8",
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  emptyText: {
    color: "#555",
    textAlign: "center",
    marginTop: 20,
    fontSize: screenWidth * 0.04,
  },
  conversationContainer: {
    marginVertical: 6,
    backgroundColor: "#f9f9f9",
    padding: 14,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  avatar: {
    width: screenWidth * 0.12,
    height: screenWidth * 0.12,
    borderRadius: (screenWidth * 0.12) / 2,
    marginRight: 14,
    backgroundColor: "#0b525b",
  },
  name: {
    fontSize: screenWidth * 0.045,
    fontWeight: "700",
    color: "#0b525b",
    maxWidth: screenWidth * 0.6,
  },
  divider: {
    backgroundColor: "#dde4f5",
    marginVertical: 6,
  },
  message: {
    fontSize: screenWidth * 0.037,
    color: "#444",
    marginBottom: 6,
  },
  date: {
    fontSize: screenWidth * 0.03,
    color: "#888",
    alignSelf: "flex-end",
  },
});
