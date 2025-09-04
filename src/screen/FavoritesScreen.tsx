import React, { useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import lugares from "../data/lugares.json";
import { useFavorites } from "../favorites/FavoritesContext";

export default function FavoritesScreen({ navigation }: any) {
  const { favorites } = useFavorites();

  const favSites = useMemo(
    () => lugares.filter((l) => favorites.includes(l.id)),
    [favorites]
  );

  if (favSites.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Aún no tienes favoritos</Text>
        <Text style={styles.emptySubtitle}>Marca sitios desde el detalle para verlos aquí.</Text>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={favSites}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate("Mapa", { screen: "Detalle", params: { site: item } })}
        >
          <Text style={styles.cardTitle}>{item.nombre}</Text>
          <Text style={styles.cardMeta}>
            {item.categoría} · {item.departamento}
          </Text>
          <Text numberOfLines={2} style={styles.cardDesc}>{item.descripcion}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
  },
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
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  cardMeta: {
    color: "#6B7280",
    marginBottom: 6,
  },
  cardDesc: {
    color: "#374151",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySubtitle: {
    color: "#6B7280",
    textAlign: "center",
  },
});
