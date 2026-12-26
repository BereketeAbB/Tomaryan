const MUTED_KEY = "ambienceMuted";

const muteListeners = new Set<() => void>();

export function subscribeAmbienceMuted(onChange: () => void): () => void {
  muteListeners.add(onChange);
  return () => muteListeners.delete(onChange);
}

/** Default: muted until the user turns sound on */
export function getAmbienceMuted(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  const stored = localStorage.getItem(MUTED_KEY);
  if (stored === null) {
    return true;
  }
  return stored === "true";
}

export function setAmbienceMuted(muted: boolean): void {
  localStorage.setItem(MUTED_KEY, muted ? "true" : "false");
  muteListeners.forEach((l) => l());
}