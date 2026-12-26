import type { Level, LevelMilestone } from "@/lib/types";

const MILESTONE_LABELS = ["፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰", "፱", "፲"] as const;

export function milestoneLabel(index: number): string {
  return MILESTONE_LABELS[index] ?? String(index + 1);
}

export function getMilestones(level: Level): LevelMilestone[] {
  return level.milestones ?? [];
}

export function resolveStartMilestoneIndex(
  level: Level,
  param: string | null,
): number {
  const milestones = getMilestones(level);
  if (milestones.length === 0 || param === null) {
    return 0;
  }
  const n = Number.parseInt(param, 10);
  if (Number.isNaN(n) || n < 0 || n >= milestones.length) {
    return 0;
  }
  return n;
}

export function startItemIndexForMilestone(
  level: Level,
  milestoneIndex: number,
): number {
  const milestones = getMilestones(level);
  if (milestones.length === 0) {
    return 0;
  }
  const m = milestones[milestoneIndex];
  return m?.itemIndex ?? 0;
}

export function activeMilestoneIndex(
  level: Level,
  itemIndex: number,
): number {
  const milestones = getMilestones(level);
  if (milestones.length === 0) {
    return 0;
  }
  let active = 0;
  for (let i = 0; i < milestones.length; i++) {
    if (itemIndex >= milestones[i].itemIndex) {
      active = i;
    }
  }
  return active;
}

export function canRestartAtMilestone(
  furthestItemIndex: number,
  milestone: LevelMilestone,
): boolean {
  return furthestItemIndex >= milestone.itemIndex;
}

export function truncateGz(gz: string, max = 42): string {
  if (gz.length <= max) {
    return gz;
  }
  return `${gz.slice(0, max)}…`;
}