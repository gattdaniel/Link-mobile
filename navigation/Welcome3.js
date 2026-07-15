import React from "react";
import { View, Text } from "react-native"; // ← ajoute Text ici
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Welcome from "../screens/Welcome";
import Welcome1 from "../screens/Welcome1";
import Welcome2 from "../screens/Welcome2";
import FormSignIn from "../screens/FormSignIn";
import FormSignUp from "../screens/FormSignUp";

import Home from "../screens/Home";
import Inbox from "../screens/Inbox";
import Department from "../screens/Department";
import Setting from "../screens/Setting";
import Profil from "../screens/Profil";
import Favorite from "../screens/Favorite";
import Privatechat from "../screens/Privatechat";

const Tab = createBottomTabNavigator();
const TabNavigator = () => {
  const insets = useSafeAreaInsets(); // 🔥 IMPORTANT

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 5,
          backgroundColor: "#0b525b",
          borderTopWidth: 0,
          elevation: 20,
        },

        tabBarActiveTintColor: "#ffffff",
        tabBarInactiveTintColor: "rgba(255,255,255,0.5)",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },

        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "";

          if (route.name === "Department") iconName = "school";
          else if (route.name === "Inbox") iconName = "chatbubble";
          else if (route.name === "Setting") iconName = "settings";
          else if (route.name === "Home") iconName = "home";

          if (!focused) iconName += "-outline";

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Department" component={Department} />
      <Tab.Screen name="Inbox" component={Inbox} />
      <Tab.Screen name="Setting" component={Setting} />
    </Tab.Navigator>
  );
};
const RootStack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {/* Écrans de bienvenue */}
      <RootStack.Screen name="Welcome" component={Welcome} />
      <RootStack.Screen name="Welcome1" component={Welcome1} />
      <RootStack.Screen name="Welcome2" component={Welcome2} />
      <RootStack.Screen name="FormSignIn" component={FormSignIn} />
      <RootStack.Screen name="FormSignUp" component={FormSignUp} />

      {/* Tabs principaux */}
      <RootStack.Screen name="AppTabs" component={TabNavigator} />

      {/* Profil */}
      <RootStack.Screen
        name="Profil"
        component={Profil}
        options={{
          headerShown: true,
          headerTitle: () => (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Ionicons name="person-circle" size={28} color="#fff" />
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  color: "#fff",
                }}
              >
                Mon Profil
              </Text>
            </View>
          ),
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: "#0b525b",
          },
        }}
      />
      <RootStack.Screen
        name="Favorite"
        component={Favorite}
        options={{
          headerShown: true,
          headerTitle: () => (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Ionicons name="heart" size={30} color="#fff" />
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  color: "#fff",
                }}
              >
                mes favoris
              </Text>
            </View>
          ),
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: "#0b525b",
          },
        }}
      />
      <RootStack.Screen
        name="Privatechat"
        component={Privatechat}
        options={{ headerShown: false }}
      />
    </RootStack.Navigator>
  );
}
