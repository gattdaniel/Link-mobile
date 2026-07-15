import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
} from "react-native";
import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../Context/AuthContext";
import Divider from "../Divider";
import { Video } from "expo-av";

export default function Profil() {
  const [favorite, setFavorite] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFav, setSelectedFav] = useState(null);

  const { user } = useAuth();

  // Récupération des notifications favorites
  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, "favorites"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFavorite(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Supprimer un favori
  const handleDelete = async (docId) => {
    try {
      await deleteDoc(doc(db, "favorites", docId));
      console.log("Favori supprimé !");
      setModalVisible(false);
    } catch (error) {
      console.log("Erreur lors de la suppression :", error);
    }
  };

  // Conversion date
  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return "";
    const date = timestamp.toDate();
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={favorite}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onLongPress={() => {
              setSelectedFav(item);
              setModalVisible(true);
            }}
            style={styles.FavoriteItem}
          >
            <View style={styles.headerRow}>
              <Image source={{ uri: item.photoURL }} style={styles.avatar} />
              <Text style={styles.name} numberOfLines={1}>
                {item.auteur}
              </Text>
            </View>

            <Divider />

            {item.messageType === "image" && item.mediaUrl ? (
              <Image
                source={{ uri: item.mediaUrl }}
                style={{ width: 200, height: 200, borderRadius: 12 }}
              />
            ) : item.messageType === "video" && item.mediaUrl ? (
              <Video
                source={{ uri: item.mediaUrl }}
                style={{ width: 200, height: 200 }}
                useNativeControls
                resizeMode="contain"
                isLooping
              />
            ) : (
              <Text style={styles.message} numberOfLines={2}>
                {item.message}
              </Text>
            )}

            <Text style={{ alignSelf: "flex-end" }}>
              {formatDate(item.createdAt)}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aucun favori pour le moment</Text>
        }
      />

      {/* Modal suppression */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 20, color:"#0b525b" }}>
              Supprimer ce favori ?
            </Text>
            {selectedFav && (
              <>
                <Text numberOfLines={2} style={{ marginBottom: 20, color:"#555" }}>
                  {selectedFav.message}
                </Text>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(selectedFav.id)}
                >
                  <Text style={styles.deleteText}>Supprimer</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.deleteButton,
                    { backgroundColor: "#0b525b", marginTop: 10 },
                  ]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: "#fff" }}>Annuler</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
    padding: 10,
    justifyContent: "center",
  },
  emptyText: {
    textAlign: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: "#2D6CDF",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  FavoriteItem: {
    margin: 5,
    backgroundColor: "#f0f4f8",
    padding: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  message: {
    marginVertical: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  deleteButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#FF4C4C",
    width: "100%",
    alignItems: "center",
  },
  deleteText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
