import { TypingRoute } from "@/components/TypingRoute";
import { getLevel, getLevelIds } from "@/lib/levels";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export function generateStaticParams() {
  return getLevelIds().map((levelId) => ({ levelId }));
}

function TypingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center text-[var(--wood-muted)]">
      በመጫን ላይ…
    </div>
  );
}

export default async function TypePage({ params }: PageProps) {
  const { levelId } = await params;
  const level = getLevel(levelId);

  if (!level) {
    notFound();
  }

  return (
    <Suspense fallback={<TypingFallback />}>
      <TypingRoute level={level} />
    </Suspense>
  );
}