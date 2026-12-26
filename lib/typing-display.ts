import { splitGraphemes } from "@/lib/typing";

export type GraphemeRun = {
  start: number;
  end: number;
  isWord: boolean;
};

export function splitIntoWordRuns(text: string): GraphemeRun[] {
  const graphemes = splitGraphemes(text);
  const runs: GraphemeRun[] = [];
  let i = 0;

  while (i < graphemes.length) {
    if (graphemes[i].trim() === "") {
      const start = i;
      while (i < graphemes.length && graphemes[i].trim() === "") {
        i++;
      }
      runs.push({ start, end: i, isWord: false });
    } else {
      const start = i;
      while (i < graphemes.length && graphemes[i].trim() !== "") {
        i++;
      }
      runs.push({ start, end: i, isWord: true });
    }
  }

  return runs;
}