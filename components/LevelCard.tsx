"use client";

import {
  getCheckpoint,
  getProgressRevision,
  isLevelCompleted,
  subscribeCheckpoints,
} from "@/lib/checkpoint-storage";
import { MilestoneStarts } from "@/components/MilestoneStarts";
import { markAudioGesture } from "@/lib/audio-gesture";
import { getMilestones } from "@/lib/milestones";
import type { Level, ScriptMode } from "@/lib/types";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";

type LevelCardProps = {
  level: Level;
  mode: ScriptMode;
};

function useProgressVersion() {
  useSyncExternalStore(
    subscribeCheckpoints,
    getProgressRevision,
    () => "",
  );
}

export function LevelCard({ level, mode }: LevelCardProps) {
  useProgressVersion();

  const milestones = useMemo(() => getMilestones(level), [level]);
  const completed = isLevelCompleted(level.id, mode);
  const checkpoint = getCheckpoint(level.id, mode);
  const inProgress = checkpoint !== null && !completed;
  const itemTotal = level.items.length;

  return (
    <article className="rounded-xl border border-[var(--wood-border)] bg-[var(--wood-surface)] p-5 transition hover:border-[var(--wood-accent)]">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-xl text-[var(--wood-accent)]">{level.title}</h2>
        {completed ? (
          <span className="shrink-0 text-sm text-[var(--wood-accent)]">
            ተጠናቋል
          </span>
        ) : inProgress ? (
          <span className="shrink-0 text-xs text-[var(--wood-muted)]">
            ቁኝት · {checkpoint.itemIndex + 1}/{itemTotal}
          </span>
        ) : null}
      </div>
      {level.description ? (
        <p className="mt-2 text-sm text-[var(--wood-muted)]">
          {level.description}
        </p>
      ) : null}
      <p className="mt-2 text-xs text-[var(--wood-muted)]">
        {itemTotal} ዕቃዎች
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {inProgress ? (
          <Link
            href={`/type/${level.id}?mode=${mode}&resume=1`}
            onClick={() => markAudioGesture()}
            className="rounded-lg border border-[var(--wood-accent)] bg-[var(--wood-accent-soft)] px-4 py-2 text-sm transition hover:opacity-90"
          >
            ቀጥል
          </Link>
        ) : null}
        <Link
          href={`/type/${level.id}?mode=${mode}${
            inProgress || completed ? "&fresh=1" : ""
          }`}
          onClick={() => markAudioGesture()}
          className="rounded-lg border border-[var(--wood-border)] bg-[var(--wood-bg)] px-4 py-2 text-sm transition hover:bg-[var(--wood-accent-soft)]"
        >
          {inProgress || completed ? "እንደገና ጀምር" : "ጀምር"}
        </Link>
      </div>
      <MilestoneStarts
        levelId={level.id}
        mode={mode}
        milestones={milestones}
      />
    </article>
  );
}