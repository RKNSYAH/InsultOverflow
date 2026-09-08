export type QuestionType = "howto" | "tooling" | "practices" | "general";

export interface QuestionInput {
  type: QuestionType;
  title: string;
  body: string;
  tags: string[];
}

export interface PostRecord extends QuestionInput {
  id: string;
  createdAt: string;
  response?: string;
  questionScore: number;
  responseScore: number;
}

export interface QuestionDraft extends QuestionInput {
  tagInput: string;
}
