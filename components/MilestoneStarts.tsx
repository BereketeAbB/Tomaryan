"use client";

import { markAudioGesture } from "@/lib/audio-gesture";
import { milestoneLabel, truncateGz } from "@/lib/milestones";
import type { LevelMilestone } from "@/lib/types";
import Link from "next/link";

type MilestoneStartsProps = {
  levelId: string;
  mode: string;
  milestones: LevelMilestone[];
};

export function MilestoneStarts({
  levelId,
  mode,
  milestones,
}: MilestoneStartsProps) {
  if (milestones.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-2 border-t border-[var(--wood-border)] pt-4">
      <p className="text-xs text-[var(--wood-muted)]">ቁኝቶች — ከእዚህ ጀምር</p>
      <ul className="space-y-2">
        {milestones.map((m, i) => (
          <li key={`${m.itemIndex}-${m.gz}`}>
            <Link
              href={`/type/${levelId}?mode=${mode}&fresh=1&m=${i}`}
              onClick={() => markAudioGesture()}
              className="block rounded-lg border border-[var(--wood-border)] bg-[var(--wood-bg)] px-3 py-2 text-sm transition hover:border-[var(--wood-accent)] hover:bg-[var(--wood-accent-soft)]"
            >
              <span className="text-[var(--wood-accent)]">
                ቁኝት {milestoneLabel(i)}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-[var(--wood-muted)]">
                {truncateGz(m.gz, 72)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}