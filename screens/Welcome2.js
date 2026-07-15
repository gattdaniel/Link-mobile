import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View, ScrollView, Dimensions } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Welcome2({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <View style={{ width: "100%", height: screenHeight * 0.35, alignItems: "center", justifyContent: "center" }}>
          <Image
            source={require("../assets/images/welcome1.png")}
            style={styles.image}
          />
          <Image
            source={require("../assets/images/welcome2.png")}
            style={styles.image1}
          />
        </View>

        <Text style={styles.title}>
          Des notifications triées,{"\n"} pour ne rien rater
        </Text>

        <Text style={styles.description}>
          Les notifications sont automatiquement classées du plus récent au plus
          ancien. Utilise les filtres par catégorie (Cours, Administration,
          Événements…) pour accéder rapidement aux infos qui te concernent et
          faciliter ta vie étudiante.
        </Text>

        <View style={styles.cumules}>
          <TouchableOpacity activeOpacity={0.3} style={styles.button} onPress={()=>navigation.goBack()}>
            <Ionicons name="arrow-back-outline" size={screenWidth * 0.06} color="black" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={()=>navigation.navigate("FormSignIn")}>
            <Ionicons name="arrow-forward-outline" size={screenWidth * 0.06} color="black" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const rotation = "15deg";
const rotation1 = "30deg";

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Math.max(screenWidth * 0.05, 10),
    paddingTop: screenHeight * 0.15,
    backgroundColor:  "#0b525b",
  },

  image: {
    width: Math.min(screenWidth * 0.8, 280),
    height: Math.min(screenWidth * 0.8, 260),
    marginBottom: 20,
    transform: [{ rotate: rotation }],
    resizeMode: "contain",
  },
  image1: {
    width: Math.min(screenWidth * 0.8, 280),
    height: Math.min(screenWidth * 0.8, 260),
    position: "absolute",
    transform: [{ rotate: rotation1 }],
    resizeMode: "contain",
  },

  title: {
    fontSize: Math.max(screenWidth * 0.06, 16),
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
    color: "#fff",
  },

  description: {
    fontSize: Math.max(screenWidth * 0.035, 12),
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
    color: "#fff",
  },

  button: {
    backgroundColor: "white",
    shadowColor: "black",
    shadowRadius: 10,
    shadowOpacity: 1,
    elevation: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12, 
    alignItems: "center",
  },

  cumules: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "70%",
    marginTop: 20,
    alignSelf: "center",
  },
});