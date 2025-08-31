import { WebView } from "react-native-webview";
import { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import lugares from "../data/lugares.json";
import { Picker } from "@react-native-picker/picker";

export default function MapScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [categoria, setCategoria] = useState<string>("");
  const [departamento, setDepartamento] = useState<string>("");

  // Obtener categorías y departamentos únicos
  const categorias = Array.from(new Set(lugares.map((l) => l.categoría)));
  const departamentos = Array.from(new Set(lugares.map((l) => l.departamento)));

  const filtered = lugares.filter((site) => {
    const matchNombre = site.nombre.toLowerCase().includes(query.toLowerCase());
    const matchCategoria = categoria ? site.categoría === categoria : true;
    const matchDepartamento = departamento
      ? site.departamento === departamento
      : true;
    return matchNombre && matchCategoria && matchDepartamento;
  });

  const markersJS = filtered
    .map(
      (site) =>
        `L.marker([${site.lat}, ${site.lng}]).addTo(map).bindPopup('<b><i>${site.nombre}</i> </b>(${site.departamento})<br><b>${site.categoría}</b><br>${site.descripcion}<br>');`
    )
    .join("\n");

  const leafletHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name='viewport' content='width=device-width, initial-scale=1.0'>
      <link rel='stylesheet' href='https://unpkg.com/leaflet/dist/leaflet.css'/>
      <style> #map { height: 100vh; width: 100vw; } body { margin:0; padding:0; } </style>
    </head>
    <body>
      <div id='map'></div>
      <script src='https://unpkg.com/leaflet/dist/leaflet.js'></script>
      <script>
        var map = L.map('map').setView([12.8654, -85.2072], 7);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 14,
          attribution: '© OpenStreetMap'
        }).addTo(map);
        ${markersJS}
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={["*"]}
        source={{ html: leafletHTML }}
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Buscar sitio..."
          value={query}
          onChangeText={setQuery}
        />
        <Picker
          selectedValue={categoria}
          style={styles.picker}
          onValueChange={(itemValue) => setCategoria(itemValue)}
        >
          <Picker.Item label="Todas las categorías" value="" />
          {categorias.map((cat) => (
            <Picker.Item key={cat} label={cat} value={cat} />
          ))}
        </Picker>
        <Picker
          selectedValue={departamento}
          style={styles.picker}
          onValueChange={(itemValue) => setDepartamento(itemValue)}
        >
          <Picker.Item label="Todos los departamentos" value="" />
          {departamentos.map((dep) => (
            <Picker.Item key={dep} label={dep} value={dep} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flex: 1,
  },
  map: {
    display: "flex",
    flex: 1,
    minHeight: 100,
  },
  searchBar: {
    position: "absolute",
    top: 5,
    left: 5,
    right: 5,
    flexDirection: "row",
  },
  input: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 12,
  },
  picker: {
    height: 50,
    width: 160,
    marginLeft: 4,
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    overflow: "hidden",
    color: "#4B5563",
    fontWeight: "bold",
  },
});
