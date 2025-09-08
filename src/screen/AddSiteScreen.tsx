import React, { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import * as Location from "expo-location";
import { addUserSite, UserSite } from "../data/userSites";

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export default function AddSiteScreen({ navigation }: any) {
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [lat, setLat] = useState<string>("");
  const [lng, setLng] = useState<string>("");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState("");
  const [loadingLoc, setLoadingLoc] = useState(false);

  async function useMyLocation() {
    try {
      setLoadingLoc(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== Location.PermissionStatus.GRANTED) {
        Alert.alert("Permiso denegado", "No se puede obtener la ubicación sin permiso");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLat(String(loc.coords.latitude));
      setLng(String(loc.coords.longitude));
    } catch (e) {
      console.warn(e);
      Alert.alert("Error", "No se pudo obtener la ubicación actual");
    } finally {
      setLoadingLoc(false);
    }
  }

  async function onSubmit() {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (!nombre || isNaN(parsedLat) || isNaN(parsedLng)) {
      Alert.alert("Faltan datos", "Nombre, latitud y longitud son obligatorios");
      return;
    }
    const id = slugify(nombre);
    const site: UserSite = {
      id,
      nombre: nombre.trim(),
      categoría: categoria || "Sitio agregado",
      departamento: departamento || "Desconocido",
      lat: parsedLat,
      lng: parsedLng,
      descripcion: descripcion || "Sitio agregado por el usuario",
      imágenes: imagen ? [imagen] : [],
    };
    try {
      await addUserSite(site);
      Alert.alert("Guardado", "Sitio agregado correctamente");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar el sitio");
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Agregar nuevo sitio</Text>

      <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
      <TextInput style={styles.input} placeholder="Categoría" value={categoria} onChangeText={setCategoria} />
      <TextInput style={styles.input} placeholder="Departamento" value={departamento} onChangeText={setDepartamento} />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Latitud" keyboardType="numeric" value={lat} onChangeText={setLat} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Longitud" keyboardType="numeric" value={lng} onChangeText={setLng} />
      </View>

      <TouchableOpacity style={styles.locBtn} onPress={useMyLocation} disabled={loadingLoc}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>{loadingLoc ? "Obteniendo ubicación..." : "Usar mi ubicación"}</Text>
      </TouchableOpacity>

      <TextInput style={styles.input} placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} multiline />
      <TextInput style={styles.input} placeholder="URL de imagen (opcional)" value={imagen} onChangeText={setImagen} />

      <TouchableOpacity style={styles.saveBtn} onPress={onSubmit}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Guardar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  locBtn: {
    backgroundColor: "#2563eb",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#16a34a",
    alignItems: "center",
    padding: 14,
    borderRadius: 10,
  },
});
