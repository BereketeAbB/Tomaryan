import type { LevelItem, ScriptMode, SegmentPhase } from "@/lib/types";

export function filterItems(
  items: LevelItem[],
  mode?: ScriptMode,
): LevelItem[] {
  return items.filter((item) => {
    if (!item.gz.trim()) {
      return false;
    }
    if (mode === "am" && !item.am.trim()) {
      return false;
    }
    return true;
  });
}

export function modeIncludesAmharic(mode: ScriptMode): boolean {
  return mode === "am" || mode === "both";
}

export function modeIncludesGeezTyping(mode: ScriptMode): boolean {
  return mode === "gz" || mode === "both";
}

export function segmentStateForItem(
  mode: ScriptMode,
  item: LevelItem,
): { phase: SegmentPhase; referenceGz: string | null } {
  if (mode === "am" && item.am.trim()) {
    return {
      phase: "am",
      referenceGz: item.gz.trim() ? item.gz : null,
    };
  }
  return { phase: "gz", referenceGz: null };
}

export function initialPhaseForMode(mode: ScriptMode): SegmentPhase {
  return mode === "am" ? "am" : "gz";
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
    return {
      action: "next_item",
      itemIndex: next,
      phase: initialPhaseForMode(mode),
    };
  }

  const next = itemIndex + 1;
  if (next >= itemCount) {
    return { action: "complete" };
  }
  return {
    action: "next_item",
    itemIndex: next,
    phase: initialPhaseForMode(mode),
  };
}