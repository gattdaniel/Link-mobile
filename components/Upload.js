export const uploadToCloudinary = async (uri, type) => {
  const CLOUD_NAME = "dpjmh4yc9";
  const UPLOAD_PRESET = "photoprofil";

  // Choix du type
  const resourceType =
    type === "video" ? "video" : type === "raw" ? "raw" : "image";

  const formData = new FormData();
  formData.append("file", { uri, type: "multipart/form-data", name: "file" });
  formData.append("upload_preset", UPLOAD_PRESET);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
      {
        method: "POST",
        body: formData,
      },
    );
    const data = await res.json();
    return data.secure_url || null; // URL publique
  } catch (err) {
    console.log("Erreur Cloudinary :", err);
    return null;
  }
};
