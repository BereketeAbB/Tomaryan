"use client";

import { HomeClient } from "@/app/home-client";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TypedLine } from "@/components/VerticalLineView";
import { isPhaseComplete } from "@/lib/typing";
import type { Level } from "@/lib/types";
import { useCallback, useEffect, useRef, useState } from "react";

const APP_TITLE = "ጦማርያን";

type GateStep = "typing" | "start" | "levels";

type HomeGateProps = {
  levels: Level[];
};

export function HomeGate({ levels }: HomeGateProps) {
  const [step, setStep] = useState<GateStep>("typing");
  const [typed, setTyped] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const focusInput = useCallback(() => {
    if (step === "typing") {
      textareaRef.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    focusInput();
  }, [focusInput, step]);

  const onChange = (value: string) => {
    if (step !== "typing") {
      return;
    }
    setTyped(value);
    if (isPhaseComplete(APP_TITLE, value)) {
      setStep("start");
    }
  };

  return (
    <div
      className="relative mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-10 md:px-8"
      onClick={focusInput}
    >
      <header className="flex items-start justify-between gap-4">
        {step === "levels" ? (
          <div>
            <h1 className="text-4xl text-[var(--wood-accent)]">{APP_TITLE}</h1>
            <p className="mt-2 text-[var(--wood-muted)]">
              በሰላም ግዕዝና አማርኛ ይጻፉ። ፍጥነት አይመረቅም።
            </p>
          </div>
        ) : (
          <div className="flex-1" />
        )}
        <ThemeToggle />
      </header>

      {step === "typing" ? (
        <section className="flex flex-1 flex-col items-center justify-center py-16">
          <p className="mb-8 text-center text-sm text-[var(--wood-muted)]">
            ለመግባት ስምውን ይጻፉ
          </p>
          <div className="w-full text-center [&_.typing-line]:text-4xl md:[&_.typing-line]:text-5xl">
            <TypedLine expected={APP_TITLE} typed={typed} isActive />
          </div>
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
            aria-label="Type app title"
          />
        </section>
      ) : null}

      {step === "start" ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-16 text-center">
          <p className="text-4xl text-[var(--wood-accent)]">{APP_TITLE}</p>
          <p className="text-[var(--wood-muted)]">እንኳን ደህና መጡ</p>
          <button
            type="button"
            className="rounded-lg border border-[var(--wood-accent)] bg-[var(--wood-accent-soft)] px-8 py-3 text-lg transition hover:opacity-90"
            onClick={() => setStep("levels")}
          >
            ጀምር
          </button>
        </section>
      ) : null}

      {step === "levels" ? <HomeClient levels={levels} /> : null}
    </div>
  );
}