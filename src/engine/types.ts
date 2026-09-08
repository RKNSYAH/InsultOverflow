export type QuestionType = "howto" | "tooling" | "practices" | "general";

export type VoteState = -1 | 0 | 1;

export type AnswerPersona =
  | "gatekeeper"
  | "mock-expert"
  | "reluctant-helper"
  | "documentation-zealot"
  | "lazy-mentor"
  | "genuinely-helpful"
  | "duplicate-hunter"
  | "minimalist-sniper"
  | "pedantic-corrector"
  | "war-story-veteran"
  | "passive-aggressive-reviewer"
  | "overengineer"
  | "confidently-wrong"
  | "burnt-out-maintainer";

export interface QuestionInput {
  type: QuestionType;
  title: string;
  body: string;
  tags: string[];
}

export interface Answer {
  id: string;
  body: string;
  createdAt: string;
  score: number;
  author: string;
  persona: AnswerPersona;
}

export interface PostRecord extends QuestionInput {
  id: string;
  createdAt: string;
  questionScore: number;
  responseScore: number;
  answers: Answer[];
  response?: string;
  userQuestionVote: VoteState;
  userAnswerVotes: Record<string, VoteState>;
}

export interface QuestionDraft extends QuestionInput {
  tagInput: string;
}
