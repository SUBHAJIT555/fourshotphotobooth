const canUseStorage = (): boolean => typeof window !== "undefined";

export const saveData = <T>(key: string, data: T): void => {
  if (!canUseStorage()) return;
  localStorage.setItem(key, JSON.stringify(data));
};

export const getData = <T>(key: string): T | null => {
  if (!canUseStorage()) return null;
  const raw = localStorage.getItem(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const removeData = (key: string): void => {
  if (!canUseStorage()) return;
  localStorage.removeItem(key);
};