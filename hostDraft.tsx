import React, { createContext, useContext, useState } from "react";
import type { GameMode } from "../types";

export interface DraftQuestion {
  text: string;
  options: string[];
  correctOptionIndex: number;
  imageUrl?: string;
  durationSeconds?: number;
  points?: number;
}

interface HostDraft {
  hostCode: string;
  hostName: string;
  mode: GameMode | null;
  teamNames: string[];
  totalQuestions: number;
  questionDurationSeconds: number;
  pointsPerCorrectAnswer: number;
  questions: DraftQuestion[];
  /** Chosen on the topic-select step; kept so "Regenerate" can re-ask the same course. */
  courseId: string | null;
  courseLabel: string | null;
}

const defaultDraft: HostDraft = {
  hostCode: "",
  hostName: "",
  mode: null,
  teamNames: [],
  totalQuestions: 5,
  questionDurationSeconds: 120,
  pointsPerCorrectAnswer: 2,
  questions: [],
  courseId: null,
  courseLabel: null,
};

const HostDraftContext = createContext<{
  draft: HostDraft;
  update: (patch: Partial<HostDraft>) => void;
} | null>(null);

export function HostDraftProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<HostDraft>(defaultDraft);
  const update = (patch: Partial<HostDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  return <HostDraftContext.Provider value={{ draft, update }}>{children}</HostDraftContext.Provider>;
}

export function useHostDraft() {
  const ctx = useContext(HostDraftContext);
  if (!ctx) throw new Error("useHostDraft must be used within HostDraftProvider");
  return ctx;
}
