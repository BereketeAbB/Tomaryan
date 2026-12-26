"use client";

import { splitIntoWordRuns } from "@/lib/typing-display";
import { compareInput, splitGraphemes } from "@/lib/typing";
import type { SegmentPhase } from "@/lib/types";

export type CompletedLine = {
  text: string;
  phase: SegmentPhase;
  referenceGz?: string;
};

type VerticalLineViewProps = {
  completed: CompletedLine[];
  referenceGz: string | null;
  phase: SegmentPhase;
  expected: string;
  typed: string;
  upcomingGz: string[];
};

function StaticGraphemeLine({
  text,
  className,
  ghost,
  compact,
}: {
  text: string;
  className?: string;
  ghost?: boolean;
  /** Smaller type for pinned Geez reference */
  compact?: boolean;
}) {
  const graphemes = splitGraphemes(text);
  const runs = splitIntoWordRuns(text);
  const sizeClass = compact
    ? "text-base leading-snug md:text-lg"
    : "text-2xl leading-relaxed md:text-3xl";

  return (
    <p
      className={`typing-line ${sizeClass} ${ghost ? "text-[var(--wood-muted)] opacity-40" : ""} ${className ?? ""}`}
    >
      {runs.map((run) => {
        const wrapClass = run.isWord ? "typing-word" : "typing-word-gap";
        return (
          <span key={run.start} className={wrapClass}>
            {graphemes.slice(run.start, run.end).map((g, local) => (
              <span key={`${run.start + local}-${g}`} className="typing-grapheme">
                {g}
              </span>
            ))}
          </span>
        );
      })}
    </p>
  );
}

function ExpectedPhraseLine({
  expected,
  correctCount,
  cursorIndex,
  isActive,
}: {
  expected: string;
  correctCount: number;
  cursorIndex: number;
  isActive: boolean;
}) {
  const graphemes = splitGraphemes(expected);
  const runs = splitIntoWordRuns(expected);

  const spanClass = (i: number) => {
    if (isActive && i === cursorIndex) {
      return "typing-grapheme typing-cursor-cell text-[var(--wood-foreground)]";
    }
    if (i < correctCount) {
      return "typing-grapheme text-[var(--wood-muted)] opacity-40";
    }
    return "typing-grapheme text-[var(--wood-muted)]";
  };

  return (
    <p
      className="typing-line text-2xl leading-relaxed md:text-3xl"
      aria-hidden
    >
      {runs.map((run) => {
        const wrapClass = run.isWord ? "typing-word" : "typing-word-gap";
        return (
          <span key={run.start} className={wrapClass}>
            {graphemes.slice(run.start, run.end).map((g, local) => {
              const i = run.start + local;
              return (
                <span key={`${i}-${g}`} className={spanClass(i)}>
                  {g}
                </span>
              );
            })}
          </span>
        );
      })}
      {isActive && cursorIndex >= graphemes.length ? (
        <span
          className="typing-grapheme typing-cursor-cell inline-block min-w-[0.35em]"
          aria-hidden
        />
      ) : null}
    </p>
  );
}

function TypedInputLine({
  typed,
  correctCount,
  hasError,
}: {
  typed: string;
  correctCount: number;
  hasError: boolean;
}) {
  const typedGraphemes = splitGraphemes(typed);
  const runs = splitIntoWordRuns(typed);

  const spanClass = (i: number) => {
    if (hasError && i >= correctCount) {
      return "typing-grapheme text-[var(--wood-error)] bg-[var(--wood-error-soft)]";
    }
    if (i < correctCount) {
      return "typing-grapheme text-[var(--wood-foreground)]";
    }
    return "typing-grapheme text-[var(--wood-foreground)]";
  };

  if (typedGraphemes.length === 0) {
    return (
      <p className="typing-input-line min-h-[1.75rem] text-base text-[var(--wood-muted)] opacity-30 md:text-lg">
        &nbsp;
      </p>
    );
  }

  return (
    <p
      className="typing-input-line text-base leading-relaxed text-[var(--wood-foreground)] md:text-lg"
      aria-label="Your typing"
    >
      {runs.map((run) => {
        const wrapClass = run.isWord ? "typing-word" : "typing-word-gap";
        return (
          <span key={run.start} className={wrapClass}>
            {typedGraphemes.slice(run.start, run.end).map((g, local) => {
              const i = run.start + local;
              return (
                <span key={`${i}-${g}`} className={spanClass(i)}>
                  {g}
                </span>
              );
            })}
          </span>
        );
      })}
    </p>
  );
}

export function TypedLine({
  expected,
  typed,
  isActive,
  ghost,
}: {
  expected: string;
  typed: string;
  isActive: boolean;
  ghost?: boolean;
}) {
  if (ghost) {
    return <StaticGraphemeLine text={expected} ghost />;
  }

  const { correctCount, hasError } = compareInput(expected, typed);
  const typedGraphemes = splitGraphemes(typed);
  const cursorIndex = typedGraphemes.length;

  return (
    <div className="flex w-full flex-col gap-3">
      <ExpectedPhraseLine
        expected={expected}
        correctCount={correctCount}
        cursorIndex={cursorIndex}
        isActive={isActive}
      />
      {isActive ? (
        <TypedInputLine
          typed={typed}
          correctCount={correctCount}
          hasError={hasError}
        />
      ) : null}
    </div>
  );
}

export function VerticalLineView({
  completed,
  referenceGz,
  phase,
  expected,
  typed,
  upcomingGz,
}: VerticalLineViewProps) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6 overflow-hidden">
      <div className="flex max-h-[28vh] flex-col gap-3 overflow-hidden opacity-55">
        {completed.map((line, idx) => (
          <div key={`done-${idx}`} className="space-y-1">
            {line.referenceGz ? (
              <StaticGraphemeLine
                text={line.referenceGz}
                className="text-lg text-[var(--wood-accent)] md:text-xl"
              />
            ) : null}
            <StaticGraphemeLine
              text={line.text}
              className="text-xl text-[var(--wood-muted)] md:text-2xl"
            />
          </div>
        ))}
      </div>

      <div className="min-h-[12rem] space-y-4 border-y border-[var(--wood-border)] py-8">
        {phase === "am" && referenceGz ? (
          <div className="mx-auto w-full max-w-2xl rounded-md bg-[var(--wood-accent-soft)] px-3 py-1.5">
            <StaticGraphemeLine
              text={referenceGz}
              compact
              className="text-[var(--wood-accent)]"
            />
          </div>
        ) : null}
        <TypedLine expected={expected} typed={typed} isActive />
        <p className="text-sm text-[var(--wood-muted)]">
          {phase === "gz" ? "ግዕዝ ይጻፉ" : "አማርኛ ይጻፉ"}
        </p>
      </div>

      <div className="flex flex-col gap-3 opacity-35">
        {upcomingGz.slice(0, 2).map((gz) => (
          <TypedLine key={gz} expected={gz} typed="" isActive={false} ghost />
        ))}
      </div>
    </div>
  );
}