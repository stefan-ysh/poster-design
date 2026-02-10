import type { PosterTemplate } from "@/lib/templates";

const USER_TEMPLATE_STORAGE_KEY = "posterlab-user-templates-v1";

export const loadUserTemplates = (): PosterTemplate[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USER_TEMPLATE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PosterTemplate[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveUserTemplates = (templates: PosterTemplate[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_TEMPLATE_STORAGE_KEY, JSON.stringify(templates));
};

export const upsertUserTemplate = (template: PosterTemplate, current: PosterTemplate[]) => {
  const exists = current.some((item) => item.id === template.id);
  const next = exists
    ? current.map((item) => (item.id === template.id ? template : item))
    : [template, ...current];
  saveUserTemplates(next);
  return next;
};

export const removeUserTemplate = (id: string, current: PosterTemplate[]) => {
  const next = current.filter((item) => item.id !== id);
  saveUserTemplates(next);
  return next;
};

