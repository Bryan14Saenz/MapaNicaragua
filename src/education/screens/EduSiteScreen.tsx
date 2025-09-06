import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function EduSiteScreen({ route, navigation }: any) {
  const { siteId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Modo Educativo</Text>
      <Text style={styles.subtitle}>Selecciona un módulo para este sitio</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Timeline", { siteId })}
      >
        <Text style={styles.buttonText}>Línea de tiempo</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.secondary]}
        onPress={() => navigation.navigate("Quiz", { siteId })}
      >
        <Text style={styles.buttonText}>Quiz / Preguntas</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F3F4F6" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 6 },
  subtitle: { color: "#6B7280", marginBottom: 16 },
  button: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#2563eb",
    marginBottom: 12,
  },
  secondary: { backgroundColor: "#16a34a" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
