import { extractQuestionSignals } from "./questionSignals";
import type { QuestionAnalysis, QuestionInput, QuestionProblem } from "./types";
import { clamp } from "./utils";

export function analyzeQuestion(input: QuestionInput): QuestionAnalysis {
  const signals = extractQuestionSignals(input);

  const clarity = clamp(
    70 -
      signals.genericTitleMatches.length * 25 -
      (signals.titleLength < 25 ? 15 : 0) +
      (signals.hasExpectedBehavior ? 15 : 0) +
      (signals.hasActualBehavior ? 15 : 0),
  );

  const hasCodeEvidence = signals.hasCode || signals.hasInlineCode;

  const context = clamp(
    Math.min(signals.bodyLength / 5, 40) +
      Math.min(signals.tagCount, 3) * 10 +
      (signals.hasVersion ? 15 : 0) +
      (hasCodeEvidence ? 20 : 0) +
      (signals.hasErrorMessage ? 15 : 0),
  );

  const effort = clamp(
    signals.effortMatches.length * 30 +
      (hasCodeEvidence ? 25 : 0) +
      (signals.hasErrorMessage ? 20 : 0) +
      (signals.hasExpectedBehavior ? 10 : 0) +
      (signals.hasActualBehavior ? 10 : 0),
  );

  const specificity = clamp(
    20 +
      Math.min(signals.tagCount, 3) * 10 +
      (signals.hasVersion ? 15 : 0) +
      (hasCodeEvidence ? 20 : 0) +
      (signals.hasErrorMessage ? 20 : 0) -
      signals.genericTitleMatches.length * 15,
  );

  const isTroubleshooting = signals.mentionsFailures;

  const problemScores: Record<QuestionProblem, number> = {
    "missing-context": clamp(100 - context),
    "no-code": isTroubleshooting && !hasCodeEvidence ? 65 : 0,
    "no-error": isTroubleshooting && !signals.hasErrorMessage ? 65 : 0,
    "no-effort": isTroubleshooting ? clamp(100 - effort) : 0,
    "vague-title": clamp(
      signals.genericTitleMatches.length * 40 +
        (signals.titleLength < 25 ? 20 : 0) -
        specificity * 0.2,
    ),
    "none": 0,
  };

  const rankedProblems = Object.entries(problemScores).sort((a, b) => b[1] - a[1]);
  const [strongestProblem, strongestScore] = rankedProblems[0];

  const primaryProblem = strongestScore >= 30 ? strongestProblem as QuestionProblem : "none";

  return {
    signals,
    clarityScore: clarity,
    context,
    effort,
    specificity,
    problemScores,
    primaryProblem
  };
}
