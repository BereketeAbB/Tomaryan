"use client";

import { MODE_LABELS } from "@/lib/mode-storage";
import type { ScriptMode } from "@/lib/types";

const MODES: ScriptMode[] = ["gz", "am", "both"];

type ModeSelectorProps = {
  value: ScriptMode;
  onChange: (mode: ScriptMode) => void;
};

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="radiogroup"
      aria-label="Script mode"
    >
      {MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          role="radio"
          aria-checked={value === mode}
          onClick={() => onChange(mode)}
          className={`rounded-lg border px-4 py-2 text-sm transition ${
            value === mode
              ? "border-[var(--wood-accent)] bg-[var(--wood-accent-soft)] text-[var(--wood-accent)]"
              : "border-[var(--wood-border)] bg-[var(--wood-surface)] hover:bg-[var(--wood-accent-soft)]"
          }`}
        >
          {MODE_LABELS[mode]}
        </button>
      ))}
    </div>
  );
}