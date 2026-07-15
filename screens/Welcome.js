import { Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  Image,
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useAuth } from "../Context/AuthContext";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function Welcome({ navigation }) {
  const { register, user } = useAuth();
  useEffect(() => {
    if (user) {
      navigation.replace("AppTabs");
    }
  }, [user]);
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/loading.png")}
        style={styles.image}
      />
      <View>
        <TouchableOpacity
          activeOpacity={0.3}
          style={styles.button}
          onPress={() => navigation.navigate("Welcome1")}
        >
          <Ionicons
            name="arrow-forward-outline"
            size={screenWidth * 0.07}
            color="black"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#0b525b",
    justifyContent: "center",
  },
  image: {
    width: screenWidth * 0.85,
    height: screenWidth * 0.85,
    marginBottom: screenHeight * 0.12,
    marginTop: screenHeight * 0.05,
    resizeMode: "contain",
  },
  button: {
    backgroundColor: "white",
    shadowColor: "black",
    shadowRadius: 10,
    shadowOpacity: 1,
    elevation: 10,
    paddingVertical: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.07,
    borderRadius: 12,
    alignItems: "center",
  },
});
