import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useAuth } from "../Context/AuthContext";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Setting({ navigation }) {
  const { logout } = useAuth();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      Toast.show({
        type: "success",
        text1: "Déconnexion réussie",
        text2: "Bye 👋",
      });
      navigation.replace("FormSignIn");
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Erreur de Déconnexion",
        text2: e.message,
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.container1}>
        <View style={styles.headerContainer}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Paramètres</Text>
              <Text style={styles.headerSubtitle}>
                Gérez votre compte et vos préférences
              </Text>
            </View>

            {/* <View style={styles.headerIcon}>
              <Ionicons name="settings-outline" size={28} color="#fff" />
            </View> */}
          </View>
        </View>
      </View>

      {/* CONTENT */}
      <View style={styles.container2}>
        {/* Boutons Profil & Déconnexion */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate("Profil")}
            style={styles.button}
          >
            {" "}
            <Text style={styles.buttonText}>Mon profil</Text>
            <Ionicons
              name="person-circle"
              size={screenWidth * 0.07}
              color="#0b525b"
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsModalVisible(true)}
            style={styles.button}
          >
            <Text style={[styles.buttonText, { color: "#0b525b" }]}>
              Déconnexion
            </Text>
            <Ionicons name="log-out-outline" size={22} color="#E53935" />
          </TouchableOpacity>
        </View>

        {/* MODAL DE CONFIRMATION DE DECONNEXION */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Confirmation de déconnexion</Text>
              <Text style={styles.modalMessage}>
                Voulez-vous vraiment vous déconnecter ?
              </Text>

              <View style={styles.buttonsRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.logoutBtn}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutText}>Se déconnecter</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setIsModalVisible(false)}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
  },

  container2: {
    flex: 4,
    backgroundColor: "#f0f4f8",
    padding: screenWidth * 0.05,
  },
  headerContainer: {
    backgroundColor: "#0b525b",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 55,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerLeft: {
    flex: 1,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
  },

  headerSubtitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 14,
    marginTop: 4,
  },

  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,

    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  buttonsContainer: {
    marginTop: screenHeight * 0.03,
    gap: screenHeight * 0.02,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,

    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  buttonText: {
    fontSize: screenWidth * 0.045,
    fontWeight: "700",
    color: "#0b525b",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    width: "80%",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0b525b",
    marginBottom: 10,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 16,
    color: "#555",
    marginBottom: 25,
    textAlign: "center",
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  logoutBtn: {
    flex: 1,
    backgroundColor: "#E53935",
    paddingVertical: 14,
    borderRadius: 12,
    marginRight: 10,
    alignItems: "center",
  },
  logoutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#0b525b",
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 10,
    alignItems: "center",
  },
  cancelText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
