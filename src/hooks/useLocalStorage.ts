/**
 * Read a value from localStorage with a fallback.
 * Returns the parsed value, or fallback if the key doesn't exist or JSON is invalid.
 */
export function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Write a value to localStorage as JSON.
 * Silently ignores errors (e.g., quota exceeded, private browsing restrictions).
 */
export function writeToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full, unavailable, or in private browsing
  }
}
