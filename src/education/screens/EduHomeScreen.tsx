import React, { useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import lugares from "../../data/lugares.json";
import { useEdu } from "../EduContext";

export default function EduHomeScreen({ navigation }: any) {
  const { getProgress } = useEdu();

  const items = useMemo(() => lugares, []);

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const prog = getProgress(item.id);
        return (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("EduSite", { siteId: item.id })}
          >
            <Text style={styles.title}>{item.nombre}</Text>
            <Text style={styles.meta}>{item.categoría} · {item.departamento}</Text>
            {prog ? (
              <Text style={styles.progress}>
                Intentos: {prog.attempts} · Mejor puntaje: {Math.round(prog.bestScore * 100)}%
              </Text>
            ) : (
              <Text style={styles.progress}>Sin progreso aún</Text>
            )}
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  meta: { color: "#6B7280", marginBottom: 6 },
  progress: { color: "#374151" },
});
