import type { AnswerPersona, QuestionType } from "../engine/types";

export type RoastTarget = 
  | "basic-concept"
  | "missing-context"
  | "no-effort"
  | "bad-practice"
  | "debugging-chaos"
  | "overconfidence"
  | "none";

export type RoastDifficulty =  
  | "beginner"
  | "intermediate"
  | "advanced";

export type RoastSeverityTier = "light" | "medium" | "harsh";

export interface RoastContext {
  questionTitle: string;
  questionBody?: string;
  questionType?: QuestionType;
  tags?: string[];
  technology?: string;
  topic?: string;
  error?: string;

  difficulty: RoastDifficulty;
  roastTarget: RoastTarget;
  severity: number;

  hasCode: boolean;
  hasError: boolean;
  hasAttemptedFix: boolean;
  evidence: string[];
}

export interface RoastPlan {
  target: RoastTarget;
  severity: number;
  tier: RoastSeverityTier;

  observation: string;
  attackAngle: string;
  jokeDirection: string;
  fakeAdvice?: string;
  evidence?: Pick<RoastContext, "hasCode" | "hasError" | "hasAttemptedFix">;

  references: {
    questionTitle: string;
    questionBody?: string;
    questionType?: QuestionType;
    tags?: string[];
    technology?: string;
    topic?: string;
    error?: string;
  };
}


export interface RoastData {
    author: string;
    persona: AnswerPersona ;
    body: string;
    createdAt: string;
    score: number;
}



