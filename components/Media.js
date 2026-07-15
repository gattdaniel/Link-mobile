import * as ImagePicker from "expo-image-picker";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { uploadToCloudinary } from "../components/Upload";

export const sendMediaMessage = async ({ user, userProfile }) => {
  try {
    // 1️⃣ Permission
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Autorisez l'accès à la galerie");
      return;
    }

    // 2️⃣ Sélection image / vidéo
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.7,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    console.log("Media sélectionné :", asset);

    // 3️⃣ Upload Cloudinary
    const mediaUrl = await uploadToCloudinary(asset.uri, asset.type);

    await addDoc(collection(db, "notifications"), {
      type: "global",
      messageType: asset.type === "video" ? "video" : "image",
      mediaUrl: mediaUrl,
      uid: user.uid,
      auteur: userProfile?.name || user?.displayName || "Utilisateur",
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.log("Erreur sendMediaMessage :", err);
  }
};
