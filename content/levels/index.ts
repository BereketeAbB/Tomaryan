import type { Level } from "@/lib/types";
import level01 from "./01.json";

const levels: Level[] = [level01 as Level];

export function getLevelIds(): string[] {
  return levels.map((l) => l.id);
}

export function getLevel(id: string): Level | undefined {
  return levels.find((l) => l.id === id);
}

export function getAllLevels(): Level[] {
  return levels;
}