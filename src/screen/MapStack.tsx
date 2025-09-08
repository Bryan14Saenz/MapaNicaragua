import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SiteDetailScreen from "./SiteDetailScreen";
import MapScreen from "./MapScreen";
import AddSiteScreen from "./AddSiteScreen";

const Stack = createNativeStackNavigator();

export default function MapStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Mapa Nicaragua"
        component={MapScreen}
        options={{ headerShown: false }}

      />
      <Stack.Screen
        name="Detalle"
        component={SiteDetailScreen}
        options={{ title: "Detalle del Sitio" }}
      />
      <Stack.Screen
        name="AgregarSitio"
        component={AddSiteScreen}
        options={{ title: "Agregar sitio" }}
      />
    </Stack.Navigator>
  );
}
