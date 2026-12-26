"use client";

import { TypingArena } from "@/components/TypingArena";
import { resolveStartMilestoneIndex } from "@/lib/milestones";
import type { Level, ScriptMode } from "@/lib/types";
import { useSearchParams } from "next/navigation";

function parseMode(value: string | null): ScriptMode {
  if (value === "gz" || value === "am" || value === "both") {
    return value;
  }
  return "both";
}

export function TypingRoute({ level }: { level: Level }) {
  const searchParams = useSearchParams();
  const mode = parseMode(searchParams.get("mode"));
  const startFresh = searchParams.get("fresh") === "1";
  const resume = searchParams.get("resume") === "1";
  const startMilestoneIndex = resolveStartMilestoneIndex(
    level,
    searchParams.get("m"),
  );

  return (
    <TypingArena
      level={level}
      mode={mode}
      startFresh={startFresh}
      resume={resume}
      startMilestoneIndex={startFresh ? startMilestoneIndex : 0}
    />
  );
}