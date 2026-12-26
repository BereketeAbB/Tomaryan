import type { ScriptMode } from "@/lib/types";

const MODE_KEY = "tomarian-mode";

const modeListeners = new Set<() => void>();

export function subscribeMode(onChange: () => void): () => void {
  modeListeners.add(onChange);
  return () => modeListeners.delete(onChange);
}

export function getStoredMode(): ScriptMode {
  if (typeof window === "undefined") {
    return "both";
  }
  const v = sessionStorage.getItem(MODE_KEY);
  if (v === "gz" || v === "am" || v === "both") {
    return v;
  }
  return "both";
}

export function setStoredMode(mode: ScriptMode): void {
  sessionStorage.setItem(MODE_KEY, mode);
  modeListeners.forEach((l) => l());
}

export const MODE_LABELS: Record<ScriptMode, string> = {
  gz: "ግዕዝ",
  am: "አማርኛ",
  both: "ሁለቱም",
};