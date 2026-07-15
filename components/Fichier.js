// services/messages/sendFileMessage.js
import * as DocumentPicker from "expo-document-picker";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { uploadToCloudinary } from "./Upload"; // ton upload Cloudinary

export const sendFileMessage = async ({ user, userProfile, deptId }) => {
  try {
    // 1️⃣ Sélection du fichier
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });

    if (result.type !== "success") return; // si annulation

    console.log("Fichier sélectionné :", result);

    // 2️⃣ Upload sur Cloudinary
    const fileUrl = await uploadToCloudinary(result.uri, "raw");

    // 3️⃣ Ajouter à Firestore
    await addDoc(collection(db, "departmentChats"), {
      type: "department",
      messageType: "file",
      mediaUrl: fileUrl,
      fileName: result.name,
      uid: user.uid,
      auteur: userProfile.prenom,
      deptId: deptId,
      timestamp: serverTimestamp(),
    });

    console.log("Fichier envoyé !");
  } catch (err) {
    console.log("Erreur sendFileMessage :", err);
  }
};
