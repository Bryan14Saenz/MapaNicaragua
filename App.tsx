import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { Text, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MapStack from "./src/screen/MapStack";
import FavoritesScreen from "./src/screen/FavoritesScreen";
import { FavoritesProvider } from "./src/favorites/FavoritesContext";

const Tab = createBottomTabNavigator();

interface TabBarIconProps {
  readonly route: any;
  readonly color: string;
  readonly size: number;
}

function ExploreScreen() {
  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Modo Explorador (pronto)</Text>
    </View>
  );
}

function EduScreen() {
  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Modo Educativo (pronto)</Text>
    </View>
  );
}

function TabBarIcon({ route, color, size }: TabBarIconProps) {
  let iconName: "map" | "search" | "school" | "heart";

  if (route.name === "Mapa") iconName = "map";
  else if (route.name === "Favoritos") iconName = "heart";
  else if (route.name === "Explorar") iconName = "search";
  else if (route.name === "Educativo") iconName = "school";
  else iconName = "map"; // default icon

  return <Ionicons name={iconName} size={size} color={color} />;
}

export default function App() {
  return (
    <FavoritesProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: (props) => (
              <TabBarIcon route={route} color={props.color} size={props.size} />
            ),
          })}
        >
          <Tab.Screen name="Mapa" component={MapStack} />
          <Tab.Screen name="Favoritos" component={FavoritesScreen} />
          <Tab.Screen name="Explorar" component={ExploreScreen} />
          <Tab.Screen name="Educativo" component={EduScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
  },
});
