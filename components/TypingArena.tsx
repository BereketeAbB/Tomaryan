"use client";

import { AmbiencePlayer } from "@/components/AmbiencePlayer";
import { MilestoneRestart } from "@/components/MilestoneRestart";
import { ResumePrompt } from "@/components/ResumePrompt";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  VerticalLineView,
  type CompletedLine,
} from "@/components/VerticalLineView";
import { markAudioGesture } from "@/lib/audio-gesture";
import {
  clearCheckpoint,
  getCheckpoint,
  markLevelCompleted,
  saveCheckpoint,
} from "@/lib/checkpoint-storage";
import { isCheckpointValid } from "@/lib/checkpoint-validate";
import {
  activeMilestoneIndex,
  getMilestones,
  milestoneLabel,
  startItemIndexForMilestone,
} from "@/lib/milestones";
import {
  advanceAfterPhaseComplete,
  filterItems,
  getExpectedText,
  segmentStateForItem,
} from "@/lib/segments";
import { isPhaseComplete } from "@/lib/typing";
import type { Level, ScriptMode, SegmentPhase } from "@/lib/types";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type TypingArenaProps = {
  level: Level;
  mode: ScriptMode;
  startFresh: boolean;
  resume: boolean;
  startMilestoneIndex: number;
};

type PlayState = "prompt" | "playing";

function applyCheckpoint(cp: ReturnType<typeof getCheckpoint>) {
  if (!cp) {
    return {
      itemIndex: 0,
      phase: "gz" as SegmentPhase,
      typed: "",
      referenceGz: null as string | null,
      furthestItemIndex: 0,
    };
  }
  const furthest =
    typeof cp.furthestItemIndex === "number"
      ? cp.furthestItemIndex
      : cp.itemIndex;
  return {
    itemIndex: cp.itemIndex,
    phase: cp.phase,
    typed: cp.typed,
    referenceGz: cp.referenceGz,
    furthestItemIndex: furthest,
  };
}

function blankRunState(
  itemIndex: number,
  items: ReturnType<typeof filterItems>,
  mode: ScriptMode,
) {
  const item = items[itemIndex];
  const segment = item
    ? segmentStateForItem(mode, item)
    : { phase: "gz" as SegmentPhase, referenceGz: null as string | null };
  return {
    itemIndex,
    phase: segment.phase,
    typed: "",
    referenceGz: segment.referenceGz,
    completed: [] as CompletedLine[],
  };
}

function freshRunState(
  itemIndex: number,
  items: ReturnType<typeof filterItems>,
  mode: ScriptMode,
) {
  const blank = blankRunState(itemIndex, items, mode);
  return {
    itemIndex: blank.itemIndex,
    phase: blank.phase,
    typed: blank.typed,
    referenceGz: blank.referenceGz,
    furthestItemIndex: itemIndex,
  };
}

export function TypingArena({
  level,
  mode,
  startFresh,
  resume,
  startMilestoneIndex,
}: TypingArenaProps) {
  const items = useMemo(
    () => filterItems(level.items, mode),
    [level.items, mode],
  );
  const milestones = useMemo(() => getMilestones(level), [level]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const freshStartIndex = useMemo(
    () => startItemIndexForMilestone(level, startMilestoneIndex),
    [level, startMilestoneIndex],
  );

  const storedCp = useMemo(
    () => getCheckpoint(level.id, mode),
    [level.id, mode],
  );
  const validCp =
    storedCp && isCheckpointValid(storedCp, level.id, mode, items)
      ? storedCp
      : null;

  const [playState, setPlayState] = useState<PlayState>(() => {
    if (startFresh || !validCp) {
      return "playing";
    }
    if (resume) {
      return "playing";
    }
    return "prompt";
  });

  const initial = useMemo(() => {
    if (startFresh) {
      return freshRunState(freshStartIndex, items, mode);
    }
    if (validCp && (resume || playState === "playing")) {
      return applyCheckpoint(validCp);
    }
    return freshRunState(0, items, mode);
  }, [startFresh, freshStartIndex, validCp, resume, playState, items, mode]);

  const [itemIndex, setItemIndex] = useState(initial.itemIndex);
  const [phase, setPhase] = useState<SegmentPhase>(initial.phase);
  const [typed, setTyped] = useState(initial.typed);
  const [completed, setCompleted] = useState<CompletedLine[]>([]);
  const [done, setDone] = useState(false);
  const [referenceGz, setReferenceGz] = useState<string | null>(
    initial.referenceGz,
  );
  const [furthestItemIndex, setFurthestItemIndex] = useState(
    initial.furthestItemIndex,
  );

  useEffect(() => {
    if (startFresh) {
      clearCheckpoint(level.id, mode);
    }
  }, [startFresh, level.id, mode]);

  const bumpFurthest = useCallback((index: number) => {
    setFurthestItemIndex((prev) => Math.max(prev, index));
  }, []);

  const persistCheckpoint = useCallback(() => {
    if (playState !== "playing" || done) {
      return;
    }
    saveCheckpoint({
      levelId: level.id,
      mode,
      itemIndex,
      phase,
      referenceGz,
      typed,
      furthestItemIndex: Math.max(furthestItemIndex, itemIndex),
      updatedAt: Date.now(),
    });
  }, [
    playState,
    done,
    level.id,
    mode,
    itemIndex,
    phase,
    referenceGz,
    typed,
    furthestItemIndex,
  ]);

  useEffect(() => {
    persistCheckpoint();
  }, [persistCheckpoint]);

  const currentItem = items[itemIndex];
  const expected =
    currentItem && !done ? getExpectedText(currentItem, phase) ?? "" : "";

  const upcomingGz = items
    .slice(itemIndex + 1)
    .map((i) => i.gz)
    .filter(Boolean);

  const milestoneActive = activeMilestoneIndex(level, itemIndex);

  const focusInput = useCallback(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    if (playState === "playing") {
      focusInput();
    }
  }, [itemIndex, phase, done, focusInput, playState]);

  const jumpToMilestone = useCallback(
    (milestoneIndex: number) => {
      const start = startItemIndexForMilestone(level, milestoneIndex);
      const next = blankRunState(start, items, mode);
      setItemIndex(next.itemIndex);
      setPhase(next.phase);
      setTyped(next.typed);
      setReferenceGz(next.referenceGz);
      setCompleted(next.completed);
      setDone(false);
      setPlayState("playing");
      saveCheckpoint({
        levelId: level.id,
        mode,
        itemIndex: start,
        phase: next.phase,
        referenceGz: next.referenceGz,
        typed: "",
        furthestItemIndex,
        updatedAt: Date.now(),
      });
    },
    [level, mode, furthestItemIndex, items],
  );

  const handleComplete = useCallback(
    (finishedPhase: SegmentPhase, item: (typeof items)[0]) => {
      const expectedText = getExpectedText(item, finishedPhase);
      if (!expectedText) {
        return;
      }

      setCompleted((prev) => {
        const next: CompletedLine = {
          text: expectedText,
          phase: finishedPhase,
        };
        if (finishedPhase === "am") {
          next.referenceGz = item.gz;
        }
        const stack = [...prev, next];
        return stack.slice(-6);
      });

      const result = advanceAfterPhaseComplete(
        mode,
        itemIndex,
        finishedPhase,
        items.length,
        item,
      );

      if (result.action === "complete") {
        markLevelCompleted(level.id, mode);
        setDone(true);
        return;
      }

      if (result.action === "next_phase") {
        setPhase("am");
        setReferenceGz(item.gz);
        setTyped("");
        return;
      }

      setItemIndex(result.itemIndex);
      bumpFurthest(result.itemIndex);
      const nextItem = items[result.itemIndex];
      if (nextItem) {
        const segment = segmentStateForItem(mode, nextItem);
        setPhase(segment.phase);
        setReferenceGz(segment.referenceGz);
      } else {
        setPhase(result.phase);
        setReferenceGz(null);
      }
      setTyped("");
    },
    [itemIndex, items, mode, level.id, bumpFurthest],
  );

  const onChange = (value: string) => {
    if (done || !currentItem || !expected || playState !== "playing") {
      return;
    }

    setTyped(value);

    if (isPhaseComplete(expected, value)) {
      handleComplete(phase, currentItem);
    }
  };

  const resetProgress = () => {
    const start = startItemIndexForMilestone(level, 0);
    clearCheckpoint(level.id, mode);
    const next = blankRunState(start, items, mode);
    setItemIndex(next.itemIndex);
    setPhase(next.phase);
    setTyped(next.typed);
    setReferenceGz(next.referenceGz);
    setCompleted(next.completed);
    setFurthestItemIndex(start);
    setDone(false);
    setPlayState("playing");
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <p>በዚህ ደረጃ ውስጥ ትክክለኛ ዕቃዎች የሉም።</p>
        <Link href="/" className="text-[var(--wood-accent)] underline">
          ወደ ቤት
        </Link>
      </div>
    );
  }

  if (playState === "prompt" && validCp) {
    return (
      <ResumePrompt
        itemIndex={validCp.itemIndex}
        itemCount={items.length}
        onResume={() => {
          markAudioGesture();
          const applied = applyCheckpoint(validCp);
          setItemIndex(applied.itemIndex);
          setPhase(applied.phase);
          setTyped(applied.typed);
          setReferenceGz(applied.referenceGz);
          setFurthestItemIndex(applied.furthestItemIndex);
          setPlayState("playing");
        }}
        onStartFresh={() => {
          markAudioGesture();
          resetProgress();
        }}
      />
    );
  }

  if (done) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
        <h2 className="text-3xl text-[var(--wood-accent)]">ተጠናቀቀ</h2>
        <p className="max-w-md text-lg text-[var(--wood-muted)]">
          በሰላም ዕረፍት ይውሰዱ። የተማሩትን በልብ ይዘው ይሂዱ።
        </p>
        <Link
          href="/"
          className="rounded-lg border border-[var(--wood-border)] bg-[var(--wood-surface)] px-6 py-3 transition hover:bg-[var(--wood-accent-soft)]"
        >
          ወደ ቤት
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col" onClick={focusInput}>
      <header className="border-b border-[var(--wood-border)] px-4 py-3 md:px-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-[var(--wood-muted)]">{level.title}</p>
            <p className="text-xs text-[var(--wood-muted)]">
              {itemIndex + 1} / {items.length}
              {milestones.length > 0 ? (
                <>
                  <span className="mx-1">·</span>
                  <span className="text-[var(--wood-accent)]">
                    ቁኝት {milestoneLabel(milestoneActive)}/
                    {milestoneLabel(milestones.length - 1)}
                  </span>
                </>
              ) : null}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <AmbiencePlayer
              src={level.audio}
              active={playState === "playing" && !done}
              playbackRate={level.playbackRate}
            />
            <ThemeToggle />
            <Link
              href="/"
              className="rounded-lg border border-[var(--wood-border)] px-3 py-1.5 text-sm hover:bg-[var(--wood-surface)]"
            >
              ውጣ
            </Link>
          </div>
        </div>
        {milestones.length > 0 ? (
          <div className="mt-3 max-w-xl">
            <MilestoneRestart
              milestones={milestones}
              furthestItemIndex={furthestItemIndex}
              activeIndex={milestoneActive}
              onRestart={jumpToMilestone}
              compact={false}
            />
          </div>
        ) : null}
      </header>

      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-8 md:px-8">
        <VerticalLineView
          completed={completed}
          referenceGz={referenceGz}
          phase={phase}
          expected={expected}
          typed={typed}
          upcomingGz={upcomingGz}
        />
        <textarea
          ref={textareaRef}
          value={typed}
          onChange={(e) => onChange(e.target.value)}
          className="pointer-events-auto absolute h-px w-px opacity-0"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Typing input"
        />
      </main>
    </div>
  );
}