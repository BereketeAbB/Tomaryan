import type { ScriptMode, SegmentPhase } from "@/lib/types";

const CHECKPOINTS_KEY = "tomarian-checkpoints";
const COMPLETED_KEY = "tomarian-completed";

export type LevelCheckpoint = {
  levelId: string;
  mode: ScriptMode;
  itemIndex: number;
  phase: SegmentPhase;
  referenceGz: string | null;
  typed: string;
  /** Furthest item index reached in this level (for milestone restart) */
  furthestItemIndex: number;
  updatedAt: number;
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export function subscribeCheckpoints(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function checkpointKey(levelId: string, mode: ScriptMode): string {
  return `${levelId}:${mode}`;
}

function readAll(): Record<string, LevelCheckpoint> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = localStorage.getItem(CHECKPOINTS_KEY);
    if (!raw) {
      return {};
    }
    return JSON.parse(raw) as Record<string, LevelCheckpoint>;
  } catch {
    return {};
  }
}

function writeAll(data: Record<string, LevelCheckpoint>) {
  localStorage.setItem(CHECKPOINTS_KEY, JSON.stringify(data));
  notify();
}

export function getCheckpoint(
  levelId: string,
  mode: ScriptMode,
): LevelCheckpoint | null {
  const cp = readAll()[checkpointKey(levelId, mode)];
  return cp ?? null;
}

export function saveCheckpoint(checkpoint: LevelCheckpoint): void {
  const data = readAll();
  data[checkpointKey(checkpoint.levelId, checkpoint.mode)] = {
    ...checkpoint,
    updatedAt: Date.now(),
  };
  writeAll(data);
}

export function clearCheckpoint(levelId: string, mode: ScriptMode): void {
  const data = readAll();
  delete data[checkpointKey(levelId, mode)];
  writeAll(data);
}

function readCompleted(): Set<string> {
  if (typeof window === "undefined") {
    return new Set();
  }
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) {
      return new Set();
    }
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function writeCompleted(set: Set<string>) {
  localStorage.setItem(COMPLETED_KEY, JSON.stringify([...set]));
  notify();
}

export function isLevelCompleted(levelId: string, mode: ScriptMode): boolean {
  return readCompleted().has(checkpointKey(levelId, mode));
}

export function markLevelCompleted(levelId: string, mode: ScriptMode): void {
  const set = readCompleted();
  set.add(checkpointKey(levelId, mode));
  writeCompleted(set);
  clearCheckpoint(levelId, mode);
}

export function getProgressRevision(): string {
  if (typeof window === "undefined") {
    return "";
  }
  return `${localStorage.getItem(CHECKPOINTS_KEY) ?? ""}|${localStorage.getItem(COMPLETED_KEY) ?? ""}`;
}