export type LevelItem = {
  am: string;
  gz: string;
};

/** In-level restart boundary; typing resumes from `itemIndex`. */
export type LevelMilestone = {
  itemIndex: number;
  gz: string;
};

export type Level = {
  id: string;
  title: string;
  description?: string;
  /** Groups levels under a heading on the home screen */
  checkpoint?: string;
  audio: string;
  /** HTML audio playbackRate (default 0.82 in player) */
  playbackRate?: number;
  /** Section start points — user may restart from any reached milestone */
  milestones?: LevelMilestone[];
  items: LevelItem[];
};

export type ScriptMode = "gz" | "am" | "both";

export type SegmentPhase = "gz" | "am";