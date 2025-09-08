import { Text, Image, ScrollView, StyleSheet, View, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../favorites/FavoritesContext";
import { Video, ResizeMode } from "expo-av";
import { useEffect, useMemo, useState } from "react";

export default function SiteDetailScreen({ route, navigation }: any) {
  const { site } = route.params;
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(site.id);

  const images: string[] = Array.isArray(site.imágenes) ? site.imágenes : [];
  // Overrides de imágenes (Wikimedia) por id sin tocar datos originales
  const imageOverrides: Record<string, string> = require("../data/image_overrides.json");
  const overrideUrl: string | undefined = imageOverrides[site.id];
  const effectiveImages: string[] = useMemo(() => {
    // Priorizar override (Wikimedia) para asegurar una imagen confiable
    if (overrideUrl) return [overrideUrl, ...images];
    return images;
  }, [images, overrideUrl]);
  const videos: string[] = Array.isArray(site.videos) ? site.videos : (site.video ? [site.video] : []);
  // Candidatas para la imagen principal (orden: override, imágenes del sitio)
  const refCandidates: string[] = useMemo(() => {
    const arr = [...effectiveImages];
    if (arr.length === 0) {
      // último recurso (no debería usarse normalmente)
      arr.push("https://images.weserv.nl/?url=upload.wikimedia.org/wikipedia/commons/1/1b/Nicaragua_%28satellite_image%29.png&w=800");
    }
    return arr;
  }, [effectiveImages]);
  const [refIndex, setRefIndex] = useState<number>(0);
  const [referenceUri, setReferenceUri] = useState<string>(refCandidates[0]);
  const [failedRef, setFailedRef] = useState<"none" | "wikimedia" | "local">("none");
  const [loadingRef, setLoadingRef] = useState<boolean>(true);

  // Si cambia el sitio o sus imágenes efectivas, reinicializa la referencia
  useEffect(() => {
    setRefIndex(0);
    setReferenceUri(refCandidates[0]);
    setFailedRef("none");
  }, [site?.id, refCandidates[0]]);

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

      {effectiveImages.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <FlatList
            data={effectiveImages}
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

      {/* Accesos al Modo Educativo */}
      <View style={styles.eduContainer}>
        <Text style={styles.eduTitle}>Modo Educativo</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            style={[styles.eduButton, { backgroundColor: "#2563eb" }]}
            onPress={() => navigation.navigate("Educativo", { screen: "Timeline", params: { siteId: site.id } })}
          >
            <Ionicons name="time" size={18} color="#fff" />
            <Text style={styles.eduButtonText}>Línea de tiempo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.eduButton, { backgroundColor: "#16a34a" }]}
            onPress={() => navigation.navigate("Educativo", { screen: "Quiz", params: { siteId: site.id } })}
          >
            <Ionicons name="help" size={18} color="#fff" />
            <Text style={styles.eduButtonText}>Quiz</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  referenceImage: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
  },
  loaderOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  eduContainer: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginTop: 4,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  eduTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  eduButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  eduButtonText: { color: "#fff", fontWeight: "600" },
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
