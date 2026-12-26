const GESTURE_KEY = "tomarian-audio-gesture";

/** Call from a Start / level link click so ambience can play after navigation. */
export function markAudioGesture(): void {
  sessionStorage.setItem(GESTURE_KEY, String(Date.now()));
}

export function consumeAudioGesture(maxAgeMs = 12_000): boolean {
  const raw = sessionStorage.getItem(GESTURE_KEY);
  if (!raw) {
    return false;
  }
  const t = Number.parseInt(raw, 10);
  if (Number.isNaN(t) || Date.now() - t > maxAgeMs) {
    sessionStorage.removeItem(GESTURE_KEY);
    return false;
  }
  return true;
}