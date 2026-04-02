export type Track = "engineering" | "humanities" | "hybrid";

export interface LibraryCard {
  title: string;
  category: string;
  description: string;
  example: string;
}

export interface GuideResult {
  question: string;
  track: Track;
  trackLabel: string;
  confidence: number;
  summary: string;
  bridge: string;
  reasoningSignals: string[];
  followUps: string[];
  assets: LibraryCard[];
  nextSteps: string[];
}

