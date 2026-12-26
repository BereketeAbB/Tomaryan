import type { Level } from "@/lib/types";

const DEFAULT_CHECKPOINT = "ደረጃዎች";

export function groupLevelsByCheckpoint(
  levels: Level[],
): { checkpoint: string; levels: Level[] }[] {
  const order: string[] = [];
  const map = new Map<string, Level[]>();

  for (const level of levels) {
    const key = level.checkpoint?.trim() || DEFAULT_CHECKPOINT;
    if (!map.has(key)) {
      map.set(key, []);
      order.push(key);
    }
    map.get(key)!.push(level);
  }

  return order.map((checkpoint) => ({
    checkpoint,
    levels: map.get(checkpoint)!,
  }));
}