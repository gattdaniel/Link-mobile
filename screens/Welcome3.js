import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import WelcomeScreen from "../screens/Welcome";
import Welcome1Screen from "../screens/Welcome1";
import Welcome2Screen from "../screens/Welcome2";

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Welcome1" component={Welcome1Screen} />
        <Stack.Screen name="Welcome2" component={Welcome2Screen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
