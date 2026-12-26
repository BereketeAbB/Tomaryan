const MUTED_KEY = "ambienceMuted";

const muteListeners = new Set<() => void>();

export function subscribeAmbienceMuted(onChange: () => void): () => void {
  muteListeners.add(onChange);
  return () => muteListeners.delete(onChange);
}

export function getAmbienceMuted(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return localStorage.getItem(MUTED_KEY) === "true";
}

export function setAmbienceMuted(muted: boolean): void {
  localStorage.setItem(MUTED_KEY, muted ? "true" : "false");
  muteListeners.forEach((l) => l());
}