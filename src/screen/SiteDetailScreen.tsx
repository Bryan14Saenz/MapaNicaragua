import { Text, Image, ScrollView, StyleSheet, View, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../favorites/FavoritesContext";
import { Video, ResizeMode } from "expo-av";

export default function SiteDetailScreen({ route }: any) {
  const { site } = route.params;
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(site.id);

  const images: string[] = Array.isArray(site.imágenes) ? site.imágenes : [];
  const videos: string[] = Array.isArray(site.videos) ? site.videos : (site.video ? [site.video] : []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{site.nombre}</Text>
          <Text style={styles.meta}>
            {site.categoría} · {site.departamento}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => toggleFavorite(site.id)}
          style={[styles.favButton, fav ? styles.favActive : null]}
        >
          <Ionicons name={fav ? "heart" : "heart-outline"} size={22} color={fav ? "#fff" : "#ef4444"} />
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>{site.descripcion}</Text>

      {images.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <FlatList
            data={images}
            keyExtractor={(uri) => uri}
            horizontal
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ width: 8 }} />}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={styles.mediaImage}
                resizeMode="cover"
              />
            )}
          />
        </View>
      )}

      {videos.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          {videos.map((v) => (
            <Video
              key={v}
              style={styles.video}
              source={{ uri: v }}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              isLooping={false}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F3F4F6",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  meta: {
    color: "#6B7280",
  },
  description: {
    color: "#4B5563",
    marginBottom: 16,
  },
  mediaImage: {
    width: 280,
    height: 180,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
  },
  video: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: "#000",
    marginBottom: 10,
  },
  favButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  favActive: {
    backgroundColor: "#ef4444",
    borderColor: "#ef4444",
  },
});
