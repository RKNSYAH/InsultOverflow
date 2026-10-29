import type { QuestionAnalysis } from "../engine/types";
import { clamp } from "./utils";

export function questionDumbness(
  analysis: QuestionAnalysis,
): number {
  return clamp(
    (100 - analysis.clarityScore) * 0.3 +
      (100 - analysis.context) * 0.3 +
      (100 - analysis.effort) * 0.2 +
      (100 - analysis.specificity) * 0.2,
  );
}

export function questionScore(analysis: QuestionAnalysis): number {
  const dumbness = questionDumbness(analysis);
  return Math.round((40 - dumbness) / 5);
}
