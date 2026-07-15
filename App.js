// App.js
import { NavigationContainer } from "@react-navigation/native";
import WelcomeStack from "./navigation/Welcome3";
import { AuthProvider } from "./Context/AuthContext";
import Toast from "react-native-toast-message";

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <WelcomeStack />
      </NavigationContainer>
      <Toast />
    </AuthProvider>
  );
}
