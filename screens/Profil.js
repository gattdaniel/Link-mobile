import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useAuth } from "../Context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { getAuth, updateProfile } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useState } from "react";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Profil() {
  const { userProfile, setUserProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const info = [
    { label: "Nom", value: userProfile?.name },
    { label: "Prénom", value: userProfile?.prenom },
    { label: "Matricule", value: userProfile?.matricule },
    { label: "Numéro", value: userProfile?.number },
    { label: "Département", value: userProfile?.departement },
    { label: "Email", value: userProfile?.email },
  ];

  const uploadToCloudinary = async (uri) => {
    const CLOUD_NAME = "dpjmh4yc9";
    const UPLOAD_PRESET = "photoprofil";
    const formData = new FormData();
    formData.append("file", { uri, type: "image/jpeg", name: "avatar.jpg" });
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData, headers: { "Content-Type": "multipart/form-data" } }
      );
      const data = await res.json();
      return data.secure_url;
    } catch (err) {
      console.log("Erreur Cloudinary :", err);
      return null;
    }
  };

  const ChangePhotoProfil = async () => {
    try {
      const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        const request = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!request.granted) {
          return alert("Veuillez autoriser l'accès à la galerie.");
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (result.canceled) return;

      const uri = result.assets[0].uri;
      setLoading(true);

      const url = await uploadToCloudinary(uri);
      if (!url) {
        alert("Upload impossible");
        setLoading(false);
        return;
      }

      const auth = getAuth();
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: url });
        await updateDoc(doc(db, "users", auth.currentUser.uid), { photoURL: url });
      }

      setUserProfile({ ...userProfile, photoURL: url });
      setLoading(false);
    } catch (error) {
      console.log("Erreur ImagePicker:", error);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.circleButton}
            onPress={ChangePhotoProfil}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : userProfile?.photoURL ? (
              <Image
                source={{ uri: userProfile.photoURL }}
                style={styles.avatar}
              />
            ) : (
              <Ionicons name="camera" size={screenWidth * 0.07} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        {info.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.value}>{item.value ?? "—"}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
    padding: screenWidth * 0.05,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#f9fbff",
    borderRadius: 24,
    padding: screenWidth * 0.05,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  row: {
    marginBottom: screenHeight * 0.02,
  },
  label: {
    fontSize: screenWidth * 0.035,
    color: "#888",
    marginBottom: 4,
  },
  value: {
    fontSize: screenWidth * 0.045,
    fontWeight: "600",
    color: "#0b525b",
  },
  buttonContainer: {
    alignItems: "center",
    marginBottom: screenHeight * 0.04,
  },
  circleButton: {
    width: screenWidth * 0.3,
    height: screenWidth * 0.3,
    borderRadius: screenWidth * 0.15,
    backgroundColor: "#0b525b",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  avatar: {
    width: screenWidth * 0.3,
    height: screenWidth * 0.3,
    borderRadius: screenWidth * 0.15,
  },
});
