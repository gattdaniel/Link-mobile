import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../Context/AuthContext";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";

export default function FormSignIn({ navigation }) {
  const { user, login } = useAuth();
  const { control, handleSubmit } = useForm();
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (user) navigation.replace("AppTabs");
  }, [user]);

  const handleResetPassword = async () => {
    if (!email) {
      return Toast.show({
        type: "error",
        text1: "Veuillez ajouter votre email ❌",
      });
    }
    try {
      await sendPasswordResetEmail(auth, email);

      Toast.show({
        type: "success",
        text1: "Mot de passe réinitialisé ✅",
      });

      setVisible(false);
      setEmail("");
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Erreur lors de l'envoi ❌",
      });
    }
  };

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);

      Toast.show({
        type: "success",
        text1: "Connexion réussie ✅",
      });

      navigation.navigate("AppTabs");
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Email ou mot de passe incorrect ❌",
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* TOP */}
        <View style={styles.top}>
          <Image
            source={require("../assets/images/loading.png")}
            style={styles.topImage}
          />

          <Text style={styles.connect}>Connecte-toi à ton compte</Text>

          <Text style={styles.connecte}>
            Entre ton email et ton mot de passe
          </Text>

          <Image
            source={require("../assets/images/inscrip.png")}
            style={styles.bgImage}
          />
        </View>

        {/* FORM */}
        <View style={styles.form}>
          <TouchableOpacity style={styles.googleBtn}>
            <Image source={require("../assets/images/Google.png")} />
            <Text style={styles.googleBtnText}>Continuer avec Google</Text>
          </TouchableOpacity>

          <View style={styles.separator}>
            <View style={styles.line} />
            <Text style={styles.separatorText}>OU plutôt</Text>
            <View style={styles.line} />
          </View>

          {/* EMAIL */}
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Email..."
                placeholderTextColor="#999"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
          />

          {/* PASSWORD */}
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Mot de passe..."
                placeholderTextColor="#999"
                secureTextEntry
                style={styles.input}
              />
            )}
          />

          <TouchableOpacity
            onPress={() => setVisible(true)}
            style={styles.forgotPassword}
          >
            <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          {/* MODAL */}
          <Modal visible={visible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setVisible(false)}
                >
                  <Ionicons name="close" size={24} color="#0b525b" />
                </TouchableOpacity>

                <Text style={styles.modalTitle}>Réinitialiser le mot de passe</Text>

                <TextInput
                  placeholder="Entrez votre email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.modalInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={handleResetPassword}
                  style={styles.modalBtn}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalBtnText}>Recevoir le lien</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* SUBMIT */}
          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            style={styles.submitBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.submitBtnText}>Se connecter</Text>
          </TouchableOpacity>

          {/* SIGNUP */}
          <View style={styles.signupRow}>
            <Text>Pas de compte ? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("FormSignUp")}>
              <Text style={styles.signupText}>Inscrivez-vous</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContainer: {
    flexGrow: 1,
  },
  top: {
    height: 260,
    backgroundColor: "#0b525b",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 20,
  },
  topImage: {
    width: 117,
    height: 113,
    marginBottom: 10,
  },
  connect: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  connecte: {
    color: "#fff",
    fontSize: 12,
    textAlign: "center",
    marginTop: 5,
  },
  bgImage: {
    width: "100%",
    height: 80,
    resizeMode: "cover",
    marginTop: 10,
  },
  form: {
    width: "90%",
    alignSelf: "center",
    backgroundColor: "#f0f4f8",
    borderRadius: 20,
    padding: 20,
    marginTop: -80,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  googleBtn: {
    width: "100%",
    height: 42,
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    flexDirection: "row",
    gap: 10,
  },
  googleBtnText: {
    fontSize: 16,
    color: "#000",
  },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#ccc",
  },
  separatorText: {
    marginHorizontal: 10,
    color: "#999",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 10,
    marginTop: 15,
    fontSize: 16,
    color: "#000",
  },
  forgotPassword: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  forgotPasswordText: {
    color: "#2D6CDF",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  closeBtn: {
    position: "absolute",
    right: 15,
    top: 15,
    padding: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0b525b",
    marginBottom: 20,
    textAlign: "center",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 16,
    color: "#333",
    marginBottom: 25,
    width: "100%",
  },
  modalBtn: {
    backgroundColor: "#0b525b",
    paddingVertical: 14,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  modalBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  submitBtn: {
    width: "100%",
    height: 42,
    marginTop: 25,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#2D6CDF",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 15,
  },
  signupText: {
    color: "#2D6CDF",
    fontWeight: "600",
  },
});
