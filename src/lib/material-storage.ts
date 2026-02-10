import type { MaterialItem } from "@/lib/materials";

const FAVORITES_KEY = "posterlab-material-favorites-v1";
const RECENT_KEY = "posterlab-material-recent-v1";
const UPLOADS_KEY = "posterlab-material-uploads-v1";
const MAX_RECENT = 24;

const safeParse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const loadFavoriteMaterialIds = () => {
  if (typeof window === "undefined") return [] as string[];
  const parsed = safeParse<string[]>(window.localStorage.getItem(FAVORITES_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
};

export const saveFavoriteMaterialIds = (ids: string[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...new Set(ids)]));
};

export const toggleFavoriteMaterialId = (id: string, current: string[]) => {
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  saveFavoriteMaterialIds(next);
  return next;
};

export const loadRecentMaterialIds = () => {
  if (typeof window === "undefined") return [] as string[];
  const parsed = safeParse<string[]>(window.localStorage.getItem(RECENT_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
};

export const pushRecentMaterialId = (id: string, current: string[]) => {
  const next = [id, ...current.filter((item) => item !== id)].slice(0, MAX_RECENT);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }
  return next;
};

export const loadUploadedMaterials = () => {
  if (typeof window === "undefined") return [] as MaterialItem[];
  const parsed = safeParse<MaterialItem[]>(window.localStorage.getItem(UPLOADS_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
};

export const saveUploadedMaterials = (materials: MaterialItem[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(UPLOADS_KEY, JSON.stringify(materials));
};

export const addUploadedMaterial = (material: MaterialItem, current: MaterialItem[]) => {
  const next = [material, ...current.filter((item) => item.id !== material.id)];
  saveUploadedMaterials(next);
  return next;
};

