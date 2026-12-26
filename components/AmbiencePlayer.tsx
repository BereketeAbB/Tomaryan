"use client";

import { consumeAudioGesture } from "@/lib/audio-gesture";
import { DEFAULT_PLAYBACK_RATE } from "@/lib/audio";
import {
  getAmbienceMuted,
  setAmbienceMuted,
  subscribeAmbienceMuted,
} from "@/lib/ambience-storage";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

const TARGET_VOLUME = 0.4;
const FADE_MS = 2200;

type AmbiencePlayerProps = {
  src: string;
  active: boolean;
  playbackRate?: number;
  showLabel?: boolean;
};

export function AmbiencePlayer({
  src,
  active,
  playbackRate = DEFAULT_PLAYBACK_RATE,
  showLabel = true,
}: AmbiencePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const muted = useSyncExternalStore(
    subscribeAmbienceMuted,
    getAmbienceMuted,
    () => false,
  );

  const clearFade = useCallback(() => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (target: number, onDone?: () => void) => {
      const el = audioRef.current;
      if (!el) {
        return;
      }
      clearFade();
      const start = el.volume;
      const steps = 24;
      const stepMs = FADE_MS / steps;
      let i = 0;
      fadeRef.current = window.setInterval(() => {
        i++;
        el.volume = start + ((target - start) * i) / steps;
        if (i >= steps) {
          clearFade();
          el.volume = target;
          onDone?.();
        }
      }, stepMs);
    },
    [clearFade],
  );

  useEffect(() => {
    const el = audioRef.current;
    if (!el) {
      return;
    }
    el.playbackRate = playbackRate;
  }, [playbackRate, src]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !active) {
      return;
    }

    el.loop = true;
    el.volume = 0;
    el.playbackRate = playbackRate;

    const play = async () => {
      if (!consumeAudioGesture()) {
        return;
      }
      try {
        await el.play();
        if (!getAmbienceMuted()) {
          fadeTo(TARGET_VOLUME);
        }
      } catch {
        /* autoplay blocked */
      }
    };

    void play();

    return () => {
      clearFade();
      el.pause();
      el.currentTime = 0;
    };
  }, [active, src, clearFade, fadeTo, playbackRate]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) {
      return;
    }
    el.muted = muted;
    setAmbienceMuted(muted);
    if (!muted && active && el.paused) {
      void el.play();
      fadeTo(TARGET_VOLUME);
    }
    if (muted) {
      fadeTo(0);
    }
  }, [muted, active, fadeTo]);

  return (
    <div className="flex items-center gap-2">
      <audio ref={audioRef} src={src} preload="auto" />
      {showLabel ? (
        <button
          type="button"
          className="rounded-lg border border-[var(--wood-border)] bg-[var(--wood-surface)] px-3 py-1.5 text-sm transition hover:bg-[var(--wood-accent-soft)]"
          onClick={() => setAmbienceMuted(!muted)}
          aria-label={muted ? "Unmute ambience" : "Mute ambience"}
        >
          {muted ? "ድምፅ ጠፍ" : "ድምፅ"}
        </button>
      ) : (
        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-lg border border-[var(--wood-border)] bg-[var(--wood-surface)] text-[var(--wood-foreground)] transition hover:bg-[var(--wood-accent-soft)]"
          onClick={() => setAmbienceMuted(!muted)}
          aria-label={muted ? "Unmute ambience" : "Mute ambience"}
        >
          {muted ? (
            <span className="text-xs">አጥ</span>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}