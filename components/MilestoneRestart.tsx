"use client";

import {
  canRestartAtMilestone,
  milestoneLabel,
  truncateGz,
} from "@/lib/milestones";
import type { LevelMilestone } from "@/lib/types";

type MilestoneRestartProps = {
  milestones: LevelMilestone[];
  furthestItemIndex: number;
  activeIndex: number;
  onRestart: (milestoneIndex: number) => void;
  compact?: boolean;
};

export function MilestoneRestart({
  milestones,
  furthestItemIndex,
  activeIndex,
  onRestart,
  compact = false,
}: MilestoneRestartProps) {
  if (milestones.length === 0) {
    return null;
  }

  return (
    <div
      className={
        compact
          ? "flex flex-wrap gap-1"
          : "flex flex-col gap-2 border-t border-[var(--wood-border)] pt-3"
      }
    >
      {!compact ? (
        <p className="text-xs text-[var(--wood-muted)]">ከቁኝት ጀምር</p>
      ) : null}
      <div className="flex flex-wrap gap-1">
        {milestones.map((m, i) => {
          const enabled = canRestartAtMilestone(furthestItemIndex, m);
          const isActive = i === activeIndex;
          return (
            <button
              key={`${m.itemIndex}-${m.gz}`}
              type="button"
              disabled={!enabled}
              title={m.gz}
              onClick={(e) => {
                e.stopPropagation();
                onRestart(i);
              }}
              className={`rounded-md border px-2 py-1 text-xs transition ${
                isActive
                  ? "border-[var(--wood-accent)] bg-[var(--wood-accent-soft)] text-[var(--wood-accent)]"
                  : enabled
                    ? "border-[var(--wood-border)] hover:bg-[var(--wood-surface)]"
                    : "border-[var(--wood-border)] opacity-40"
              }`}
            >
              {compact
                ? `ቁ${milestoneLabel(i)}`
                : `ቁኝት ${milestoneLabel(i)}`}
            </button>
          );
        })}
      </div>
      {!compact && milestones[activeIndex] ? (
        <p className="text-xs leading-relaxed text-[var(--wood-muted)]">
          {truncateGz(milestones[activeIndex].gz, 64)}
        </p>
      ) : null}
    </div>
  );
}