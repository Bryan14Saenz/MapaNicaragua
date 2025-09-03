import { Text, Image, ScrollView, StyleSheet } from "react-native";

export default function SiteDetailScreen({ route }: any) {
  const { site } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{site.nombre}</Text>
      <Text style={styles.description}>{site.descripcion}</Text>

      {site.imágenes?.map((img: string) => (
        <Image
          key={img}
          source={{ uri: img }}
          style={{ width: "100%", height: 200, marginBottom: 10 }}
          resizeMode="cover"
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#000000",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  description: {
    color: "#4B5563",
    marginBottom: 16,
  },
});
