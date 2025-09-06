import { createNativeStackNavigator } from "@react-navigation/native-stack";
import EduHomeScreen from "./screens/EduHomeScreen";
import EduSiteScreen from "./screens/EduSiteScreen";
import TimelineScreen from "./screens/TimelineScreen";
import QuizScreen from "./screens/QuizScreen";

const Stack = createNativeStackNavigator();

export default function EduStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="EduHome" component={EduHomeScreen} options={{ title: "Modo Educativo" }} />
      <Stack.Screen name="EduSite" component={EduSiteScreen} options={{ title: "Contenido del sitio" }} />
      <Stack.Screen name="Timeline" component={TimelineScreen} options={{ title: "Línea de tiempo" }} />
      <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: "Quiz" }} />
    </Stack.Navigator>
  );
}
