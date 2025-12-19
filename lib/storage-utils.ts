const STORAGE_VERSION = "1.0.0";
const VERSION_KEY = "app_version";

export class StorageManager {
  private static instance: StorageManager;

  private constructor() {
    this.initializeStorage();
  }

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  private isBrowser(): boolean {
    return typeof window !== "undefined" && typeof localStorage !== "undefined";
  }

  private initializeStorage() {
    if (!this.isBrowser()) return;

    const currentVersion = localStorage.getItem(VERSION_KEY);

    if (currentVersion !== STORAGE_VERSION) {
      console.log("[food-vendor] Version mismatch, clearing storage");

      const authData = localStorage.getItem("auth_token");
      localStorage.clear();

      if (authData) {
        localStorage.setItem("auth_token", authData);
      }

      localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
    }
  }

  setItem<T>(key: string, value: T): void {
    if (!this.isBrowser()) return;

    try {
      const serialized = JSON.stringify({
        data: value,
        timestamp: Date.now(),
        version: STORAGE_VERSION,
      });
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error("[food-vendor] Storage error:", error);
    }
  }

  getItem<T>(key: string): T | null {
    if (!this.isBrowser()) return null;

    try {
      const item = localStorage.getItem(key);
      if (!item) return null;

      const parsed = JSON.parse(item);

      if (parsed.version !== STORAGE_VERSION) {
        localStorage.removeItem(key);
        return null;
      }

      return parsed.data as T;
    } catch (error) {
      console.error("[food-vendor] Storage retrieval error:", error);
      return null;
    }
  }

  removeItem(key: string): void {
    if (!this.isBrowser()) return;
    localStorage.removeItem(key);
  }

  clear(): void {
    if (!this.isBrowser()) return;
    localStorage.clear();
    localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
  }
}

export const storage = StorageManager.getInstance();
