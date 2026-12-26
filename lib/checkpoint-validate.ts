import type { LevelCheckpoint } from "@/lib/checkpoint-storage";
import type { LevelItem, ScriptMode } from "@/lib/types";
import { modeIncludesAmharic } from "@/lib/segments";

export function isCheckpointValid(
  checkpoint: LevelCheckpoint,
  levelId: string,
  mode: ScriptMode,
  items: LevelItem[],
): boolean {
  if (checkpoint.levelId !== levelId || checkpoint.mode !== mode) {
    return false;
  }
  if (items.length === 0) {
    return false;
  }
  if (checkpoint.itemIndex < 0 || checkpoint.itemIndex >= items.length) {
    return false;
  }
  if (checkpoint.phase !== "gz" && checkpoint.phase !== "am") {
    return false;
  }
  if (
    typeof checkpoint.furthestItemIndex === "number" &&
    (checkpoint.furthestItemIndex < 0 ||
      checkpoint.furthestItemIndex >= items.length)
  ) {
    return false;
  }
  if (checkpoint.phase === "gz" && mode === "am") {
    return false;
  }
  if (checkpoint.phase === "am") {
    if (!modeIncludesAmharic(mode)) {
      return false;
    }
    const item = items[checkpoint.itemIndex];
    if (!item.am.trim()) {
      return false;
    }
  }
  return true;
}