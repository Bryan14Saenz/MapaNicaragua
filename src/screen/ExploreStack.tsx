import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ExploreScreen from "./ExploreScreen";
import SiteDetailScreen from "./SiteDetailScreen";

const Stack = createNativeStackNavigator();

export default function ExploreStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Explorar"
        component={ExploreScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Detalle"
        component={SiteDetailScreen}
        options={{ title: "Detalle del Sitio" }}
      />
    </Stack.Navigator>
  );
}
