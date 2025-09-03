import { WebView } from "react-native-webview";
import { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import lugares from "../data/lugares.json";
import { Picker } from "@react-native-picker/picker";

export default function MapScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [categoría, setCategoría] = useState<string>("");
  const [departamento, setDepartamento] = useState<string>("");

  // Obtener categorías y departamentos únicos
  const categorías = Array.from(new Set(lugares.map((l) => l.categoría)));
  const departamentos = Array.from(new Set(lugares.map((l) => l.departamento)));

  const filtered = lugares.filter((site) => {
    const matchNombre = site.nombre.toLowerCase().includes(query.toLowerCase());
    const matchCategoría = categoría ? site.categoría === categoría : true;
    const matchDepartamento = departamento
      ? site.departamento === departamento
      : true;
    return matchNombre && matchCategoría && matchDepartamento;
  });

  const markersJS = filtered
    .map((site) => {
      const buttonStyle = [
        "background: #2563eb;",
        "color: #fff;",
        "border: none;",
        "border-radius: 6px;",
        "padding: 8px 16px;",
        "font-size: 15px;",
        "font-weight: bold;",
        "cursor: pointer;",
        "margin-top: 8px;",
        "box-shadow: 0 2px 6px rgba(0,0,0,0.15);",
        "transition: background 0.2s;",
      ].join(" ");
      const popupContent = `<b><i>${site.nombre}</i></b> (${site.departamento})<br><b>${site.categoría}</b><br>${site.descripcion}<br><br><button style='${buttonStyle}' onclick="window.ReactNativeWebView.postMessage('site:${site.id}')">Ver detalles</button>`;
      return `L.marker([${site.lat}, ${
        site.lng
      }]).addTo(map).bindPopup('${popupContent.replace(/'/g, "&#39;")}')`;
    })
    .join("\n");

  const leafletHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name='viewport' content='width=device-width, initial-scale=1.0'>
      <link rel='stylesheet' href='https://unpkg.com/leaflet/dist/leaflet.css'/>
      <style>
        #map { height: 100vh; width: 100vw; } body { margin:0; padding:0; }
        .ver-detalle-btn {
          background: #2563eb !important;
          color: #fff !important;
          border: none !important;
          border-radius: 6px !important;
          padding: 8px 16px !important;
          font-size: 15px !important;
          font-weight: bold !important;
          cursor: pointer !important;
          margin-top: 8px !important;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15) !important;
          transition: background 0.2s !important;
        }
        .ver-detalle-btn:hover {
          background: #1e40af !important;
        }
      </style>
    </head>
    <body>
      <div id='map'></div>
      <script src='https://unpkg.com/leaflet/dist/leaflet.js'></script>
      <script>
    var map = L.map('map', { zoomControl: false }).setView([12.8654, -85.2072], 7);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 14,
          attribution: '© OpenStreetMap',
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
        onMessage={(event) => {
          const msg = event.nativeEvent.data;
          if (msg.startsWith("site:")) {
            const siteId = msg.replace("site:", "");
            const siteObj = lugares.find((l) => l.id === siteId);
            if (siteObj) {
              navigation.navigate("Detalle", { site: siteObj });
            }
          }
        }}
      />
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Buscar sitio..."
          value={query}
          onChangeText={setQuery}
        />
        <Picker
          selectedValue={categoría}
          style={styles.picker}
          onValueChange={(itemValue) => setCategoría(itemValue)}
        >
          <Picker.Item label="Todas las categorías" value="" />
          {categorías.map((cat) => (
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
    minHeight: 500,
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
    height: 50,
    marginRight: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "white",
  },
  picker: {
    overflow: "hidden",
    fontWeight: "bold",
    height: 50,
    width: 160,
    marginLeft: 4,
    borderRadius: 12,
    color: "#4B5563",
    backgroundColor: "#f3f4f6",
  },
});
