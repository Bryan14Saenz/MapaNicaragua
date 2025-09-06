import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import timelines from "../data/timelines.json";

interface TimelineItem { year: number; title: string; description: string }

type AllTimelines = Record<string, TimelineItem[]>;

export default function TimelineScreen({ route }: any) {
  const { siteId } = route.params;
  const data = (timelines as AllTimelines)[siteId] ?? [];

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Sin datos de línea de tiempo</Text>
        <Text style={styles.emptySub}>Pronto agregaremos más información para este sitio.</Text>
      </View>
    );
  }

  const sorted = [...data].sort((a, b) => a.year - b.year);

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={sorted}
      keyExtractor={(item, idx) => `${item.year}-${idx}`}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.year}>{item.year}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.desc}>{item.description}</Text>
        </View>
      )}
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
  year: { fontSize: 18, fontWeight: "bold", color: "#2563eb" },
  title: { fontSize: 16, fontWeight: "600", marginTop: 4 },
  desc: { color: "#374151", marginTop: 4 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  emptySub: { color: "#6B7280", textAlign: "center" },
});
