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

export type QuestionProblem = "missing-context" | "no-code" | "no-error" | "no-effort" | "vague-title" | "none";

export interface QuestionEvidence {
  kind:
    | "technology"
    | "attempt"
    | "expected"
    | "actual"
    | "error"
    | "generic-title";

  text: string;
  source: "title" | "body" | "tag";
}


export interface QuestionSignals {
  titleLength: number;
  bodyLength: number;
  tagCount: number;

  hasCode: boolean;
  hasInlineCode: boolean;
  mentionsFailures: boolean;
  hasErrorMessage: boolean;
  hasVersion: boolean;
  hasAttemptedFix: boolean;
  hasExpectedBehavior: boolean;
  hasActualBehavior: boolean;

  genericTitleMatches: string[];
  effortMatches: string[];

  evidence: QuestionEvidence[];
}

export interface QuestionAnalysis {
  signals: QuestionSignals;

  clarityScore: number;
  context: number;
  effort: number;
  specificity: number;

  problemScores: Record<QuestionProblem, number>;
  primaryProblem: QuestionProblem;
}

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
  answers: Answer[];
  response?: string;
  userQuestionVote: VoteState;
  userAnswerVotes: Record<string, VoteState>;
}

export interface QuestionDraft extends QuestionInput {
  tagInput: string;
}
