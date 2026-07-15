import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Welcome1({ navigation }) {
  return (
    <View style={styles.container}>
      {/* CONTENU */}
      <View style={styles.content}>
        <Image
          source={require("../assets/images/Welcome.png")}
          style={styles.image}
        />

        <Text style={styles.title}>Bienvenue dans IUTify</Text>

        <Text style={styles.description}>
          L’application officielle pour ne plus jamais rater une info de ton IUT.
          Communiqués, rappels de cours, événements... Tout est là, au bon moment.
        </Text>
      </View>

      {/* BOUTONS FIXES EN BAS */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.3}
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={screenWidth * 0.07}
            color="black"
          />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.3}
          style={styles.button}
          onPress={() => navigation.navigate("Welcome2")}
        >
          <Ionicons
            name="arrow-forward-outline"
            size={screenWidth * 0.07}
            color="blue"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:  "#0b525b",
    justifyContent: "space-between", // 🔥 clé pour grand écran
    paddingVertical: 30,
  },

  content: {
    alignItems: "center",
    paddingHorizontal: Math.max(screenWidth * 0.05, 15),
    marginTop: screenHeight * 0.05,
  },

  image: {
    width: Math.min(screenWidth * 0.8, 300),
    height: Math.min(screenWidth * 0.8, 300),
    resizeMode: "contain",
    marginBottom: 20,
  },

  title: {
    fontSize: Math.max(screenWidth * 0.06, 20),
    fontWeight: "600",
    textAlign: "center",
    color: "#fff",
    marginBottom: 15,
  },

  description: {
    fontSize: Math.max(screenWidth * 0.035, 13),
    textAlign: "center",
    color: "#fff",
    lineHeight: 20,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "70%",
    alignSelf: "center",
    marginBottom: 20,
  },

  button: {
    backgroundColor: "white",
    shadowColor: "black",
    shadowRadius: 10,
    shadowOpacity: 0.3,
    elevation: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
  },
});