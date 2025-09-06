import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity, FlatList } from "react-native";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import lugares from "../data/lugares.json";

interface Place {
  id: string;
  nombre: string;
  lat: number;
  lng: number;
  departamento: string;
  categoría: string;
  descripcion: string;
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export default function ExploreScreen({ navigation }: any) {
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const webRef = useRef<WebView>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);
      if (status !== Location.PermissionStatus.GRANTED) {
        setErrorMsg("Permiso de ubicación denegado");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });

      // Suscribirse a cambios de ubicación (suave) para mover el marcador
      await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 50 },
        (update) => {
          setCoords({ lat: update.coords.latitude, lng: update.coords.longitude });
        }
      );
    })();
  }, []);

  const nearest = useMemo(() => {
    if (!coords) return [] as Array<Place & { distanceKm: number }>;
    return (lugares as Place[])
      .map((p) => ({
        ...p,
        distanceKm: haversineKm(coords, { lat: p.lat, lng: p.lng }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 10);
  }, [coords]);

  const nearbyWithinRadius = useMemo(() => {
    if (!coords) return [] as Array<Place & { distanceKm: number }>;
    return nearest.filter((p) => p.distanceKm <= radiusKm);
  }, [nearest, radiusKm, coords]);

  const markersJS = useMemo(() => {
    return (lugares as Place[])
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
        const popupContent = `<b><i>${site.nombre}</i></b> (${site.departamento})<br><b>${site.categoría}</b><br>${site.descripcion}<br><br><button style='${buttonStyle}' onclick="window.ReactNativeWebView.postMessage('route:${site.id}')">Trazar ruta</button> <button style='${buttonStyle}' onclick="window.ReactNativeWebView.postMessage('site:${site.id}')">Ver detalles</button>`;
        return `L.marker([${site.lat}, ${site.lng}]).addTo(map).bindPopup('${popupContent.replace(/'/g, "&#39;")}')`;
      })
      .join("\n");
  }, []);

  const leafletHTML = useMemo(() => {
    const userMarkerJs = coords
      ? `var myMarker = L.marker([${coords.lat}, ${coords.lng}], { icon: L.icon({ iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', iconAnchor: [12, 41] }) }).addTo(map).bindPopup('Mi ubicación');
         var myCircle = L.circle([${coords.lat}, ${coords.lng}], { radius: ${radiusKm * 1000}, color: '#2563eb', fillColor: '#93c5fd', fillOpacity: 0.2 }).addTo(map);`
      : "";

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
        <link rel='stylesheet' href='https://unpkg.com/leaflet/dist/leaflet.css'/>
        <style>
          #map { height: 100vh; width: 100vw; } body { margin:0; padding:0; }
        </style>
      </head>
      <body>
        <div id='map'></div>
        <script src='https://unpkg.com/leaflet/dist/leaflet.js'></script>
        <script>
          var map = L.map('map', { zoomControl: false }).setView([${coords ? coords.lat : 12.8654}, ${coords ? coords.lng : -85.2072}], ${coords ? 12 : 7});
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 17,
            attribution: '© OpenStreetMap',
          }).addTo(map);

          var currentRoute;
          function drawRoute(lat, lng) {
            if (!(${coords ? "true" : "false"})) return;
            var points = [ [${coords ? coords.lat : 0}, ${coords ? coords.lng : 0}], [lat, lng] ];
            if (currentRoute) { map.removeLayer(currentRoute); }
            currentRoute = L.polyline(points, { color: '#ef4444', weight: 4 }).addTo(map);
            var b = L.latLngBounds(points);
            map.fitBounds(b, { padding: [40, 40] });
          }

          ${markersJS}
          ${userMarkerJs}

          window.addEventListener('message', function(e) {
            var data = e.data || '';
            if (typeof data === 'string' && data.startsWith('draw:')) {
              var coordsStr = data.replace('draw:', '').split(',');
              var lat = parseFloat(coordsStr[0]);
              var lng = parseFloat(coordsStr[1]);
              drawRoute(lat, lng);
            }
          });
        </script>
      </body>
      </html>
    `;
  }, [coords, radiusKm, markersJS]);

  const handleMessage = (event: any) => {
    const msg: string = event.nativeEvent.data || "";
    if (msg.startsWith("site:")) {
      const siteId = msg.replace("site:", "");
      const siteObj = (lugares as Place[]).find((l) => l.id === siteId);
      if (siteObj) navigation.navigate("Detalle", { site: siteObj });
    }
    if (msg.startsWith("route:")) {
      const siteId = msg.replace("route:", "");
      const siteObj = (lugares as Place[]).find((l) => l.id === siteId);
      if (siteObj && coords && webRef.current) {
        const js = `drawRoute(${siteObj.lat}, ${siteObj.lng}); true;`;
        webRef.current.injectJavaScript(js);
      }
    }
  };

  const renderNearbyItem = ({ item }: { item: Place & { distanceKm: number } }) => (
    <TouchableOpacity
      style={styles.nearItem}
      onPress={() => {
        if (webRef.current) {
          const js = `drawRoute(${item.lat}, ${item.lng}); true;`;
          webRef.current.injectJavaScript(js);
        }
      }}
    >
      <Text style={styles.nearTitle}>{item.nombre}</Text>
      <Text style={styles.nearSubtitle}>{item.departamento} • {item.distanceKm.toFixed(1)} km</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html: leafletHTML }}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        onMessage={handleMessage}
      />

      <View style={styles.overlay}>
        <View style={styles.overlayHeader}>
          <Text style={styles.overlayTitle}>Cerca de mí</Text>
          <View style={styles.radiusRow}>
            {[5, 10, 25, 50].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.radiusPill, radiusKm === r && styles.radiusPillActive]}
                onPress={() => setRadiusKm(r)}
              >
                <Text style={[styles.radiusText, radiusKm === r && styles.radiusTextActive]}>{r} km</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {errorMsg && <Text style={styles.error}>{errorMsg}</Text>}
        {!coords && !errorMsg && (
          <Text style={styles.info}>Obteniendo ubicación...</Text>
        )}
        {!!coords && nearbyWithinRadius.length === 0 && (
          <Text style={styles.info}>No hay sitios dentro de {radiusKm} km</Text>
        )}
        {!!coords && nearbyWithinRadius.length > 0 && (
          <FlatList
            data={nearbyWithinRadius}
            keyExtractor={(item) => item.id}
            renderItem={renderNearbyItem}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1, minHeight: 500 },
  overlay: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 12,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  overlayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  overlayTitle: { fontWeight: "bold", fontSize: 16 },
  radiusRow: { flexDirection: "row", gap: 6 },
  radiusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
  },
  radiusPillActive: { backgroundColor: "#2563eb" },
  radiusText: { color: "#111827", fontWeight: "bold" },
  radiusTextActive: { color: "white" },
  error: { color: "#b91c1c", marginBottom: 6 },
  info: { color: "#374151", marginBottom: 6 },
  nearItem: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    marginRight: 8,
    minWidth: 220,
  },
  nearTitle: { fontWeight: "bold" },
  nearSubtitle: { color: "#6b7280" },
});
