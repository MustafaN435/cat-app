import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import UploadScreen from "../screens/UploadScreen";

export type RootStackParamList = {
  Home: undefined;
  Upload: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: "Cat Gallery" }}
        />
        <Stack.Screen
          name="Upload"
          component={UploadScreen}
          options={{ title: "Upload Cat" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
