type ResumePromptProps = {
  itemIndex: number;
  itemCount: number;
  onResume: () => void;
  onStartFresh: () => void;
};

export function ResumePrompt({
  itemIndex,
  itemCount,
  onResume,
  onStartFresh,
}: ResumePromptProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--wood-border)] bg-[var(--wood-bg)] p-6 shadow-lg">
        <h2 className="text-xl text-[var(--wood-accent)]">ቁኝት ተገኝቷል</h2>
        <p className="mt-3 text-[var(--wood-muted)]">
          ከዕቃ {itemIndex + 1} ከ {itemCount} መቀጠል ይችላሉ።
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="flex-1 rounded-lg border border-[var(--wood-accent)] bg-[var(--wood-accent-soft)] px-4 py-2 text-sm transition hover:opacity-90"
            onClick={onResume}
          >
            ቀጥል
          </button>
          <button
            type="button"
            className="flex-1 rounded-lg border border-[var(--wood-border)] bg-[var(--wood-surface)] px-4 py-2 text-sm transition hover:bg-[var(--wood-accent-soft)]"
            onClick={onStartFresh}
          >
            እንደገና ጀምር
          </button>
        </div>
      </div>
    </div>
  );
}