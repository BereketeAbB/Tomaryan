const segmenter = new Intl.Segmenter("am", { granularity: "grapheme" });

export function splitGraphemes(text: string): string[] {
  return [...segmenter.segment(text)].map((s) => s.segment);
}

export type CompareResult = {
  graphemes: string[];
  correctCount: number;
  isComplete: boolean;
  hasError: boolean;
};

export function compareInput(expected: string, typed: string): CompareResult {
  const graphemes = splitGraphemes(expected);
  const typedGraphemes = splitGraphemes(typed);

  let correctCount = 0;
  let hasError = false;

  for (let i = 0; i < typedGraphemes.length; i++) {
    if (typedGraphemes[i] === graphemes[i]) {
      correctCount++;
    } else {
      hasError = true;
      break;
    }
  }

  const isComplete =
    !hasError &&
    typedGraphemes.length === graphemes.length &&
    correctCount === graphemes.length;

  return { graphemes, correctCount, isComplete, hasError };
}

export function isPhaseComplete(expected: string, typed: string): boolean {
  return compareInput(expected, typed).isComplete;
}