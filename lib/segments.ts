import type { LevelItem, ScriptMode, SegmentPhase } from "@/lib/types";

export function filterItems(items: LevelItem[]): LevelItem[] {
  return items.filter((item) => item.gz.trim().length > 0);
}

export function modeIncludesAmharic(mode: ScriptMode): boolean {
  return mode === "am" || mode === "both";
}

export function getExpectedText(
  item: LevelItem,
  phase: SegmentPhase,
): string | null {
  if (phase === "gz") {
    return item.gz;
  }
  if (!item.am.trim()) {
    return null;
  }
  return item.am;
}

export type AdvanceResult =
  | { action: "next_phase"; phase: SegmentPhase }
  | { action: "next_item"; itemIndex: number; phase: SegmentPhase }
  | { action: "complete" };

export function advanceAfterPhaseComplete(
  mode: ScriptMode,
  itemIndex: number,
  phase: SegmentPhase,
  itemCount: number,
  item: LevelItem,
): AdvanceResult {
  if (phase === "gz") {
    if (modeIncludesAmharic(mode) && item.am.trim().length > 0) {
      return { action: "next_phase", phase: "am" };
    }
    const next = itemIndex + 1;
    if (next >= itemCount) {
      return { action: "complete" };
    }
    return { action: "next_item", itemIndex: next, phase: "gz" };
  }

  const next = itemIndex + 1;
  if (next >= itemCount) {
    return { action: "complete" };
  }
  return { action: "next_item", itemIndex: next, phase: "gz" };
}