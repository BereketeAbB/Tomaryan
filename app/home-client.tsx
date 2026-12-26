"use client";

import { LevelCard } from "@/components/LevelCard";
import { ModeSelector } from "@/components/ModeSelector";
import { groupLevelsByCheckpoint } from "@/lib/level-groups";
import {
  getStoredMode,
  setStoredMode,
  subscribeMode,
} from "@/lib/mode-storage";
import type { Level, ScriptMode } from "@/lib/types";
import { useMemo, useSyncExternalStore } from "react";

type HomeClientProps = {
  levels: Level[];
};

export function HomeClient({ levels }: HomeClientProps) {
  const mode = useSyncExternalStore(
    subscribeMode,
    getStoredMode,
    (): ScriptMode => "both",
  );

  const groups = useMemo(
    () => groupLevelsByCheckpoint(levels),
    [levels],
  );

  const onModeChange = (next: ScriptMode) => {
    setStoredMode(next);
  };

  return (
    <>
      <section className="mt-10 space-y-3">
        <h2 className="text-sm font-medium text-[var(--wood-muted)]">አማልክት</h2>
        <ModeSelector value={mode} onChange={onModeChange} />
        <p className="text-xs text-[var(--wood-muted)]">
          ግዕዝ ወይም ሁለቱም — ግዕዝ በመጀመሪያ። አማርኛ — ግዕዝ ማስታወሻ ብቻ። ቁኝት በአሳሽ ውስጥ ይቀመጣል።
        </p>
      </section>

      <div className="mt-10 flex flex-col gap-10">
        {groups.map((group) => (
          <section key={group.checkpoint} className="space-y-4">
            <h2 className="border-b border-[var(--wood-border)] pb-2 text-lg text-[var(--wood-accent)]">
              {group.checkpoint}
            </h2>
            <div className="flex flex-col gap-4">
              {group.levels.map((level) => (
                <LevelCard key={level.id} level={level} mode={mode} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}