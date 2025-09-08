import AsyncStorage from "@react-native-async-storage/async-storage";

export type UserSite = {
  id: string;
  nombre: string;
  categoría: string;
  departamento: string;
  lat: number;
  lng: number;
  descripcion: string;
  imágenes?: string[];
};

const STORAGE_KEY = "user_sites_v1";

export async function getUserSites(): Promise<UserSite[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn("getUserSites error", e);
    return [];
  }
}

export async function addUserSite(site: UserSite): Promise<void> {
  const current = await getUserSites();
  const exists = current.some((s) => s.id === site.id);
  const arr = exists ? current.map((s) => (s.id === site.id ? site : s)) : [...current, site];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}
