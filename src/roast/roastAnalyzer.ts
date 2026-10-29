import type { QuestionAnalysis, QuestionInput } from "../engine/types";
import { clamp } from "../engine/utils";
import type { RoastContext, RoastTarget, RoastDifficulty } from "./types";

const BASIC_CONCEPT_PATTERN =
  /\b(?:how (?:do|can|should) i|how to)\s+(?:rename (?:a )?variable|create (?:a )?(?:page|component|variable)|declare (?:a )?variable|print (?:a )?value|write (?:a )?loop)\b/i;

const BAD_PRACTICE_PATTERN =
  /\b(?:store passwords? in plain\s*text|hardcode (?:a )?(?:password|secret|api key)|disable authentication|ignore input validation|concatenate sql)\b/i;

const OVERCONFIDENCE_PATTERN =
  /\b(?:javascript|typescript|react|vite|node(?:\.js)?|python)\s+is\s+(?:clearly\s+|obviously\s+)?broken\b/i;

function extractTopic(title: string): string {
  return (
    title
      .trim()
      .replace(/[?!]+$/, "")
      .replace(
        /^(?:please help(?: me)?(?: with)?|how (?:do|can|should) i|how to|what is)\s+/i,
        "",
      ) || title.trim()
  );
}

function uniqueEvidence(analysis: QuestionAnalysis): string[] {
  return [
    ...new Set(
      analysis.signals.evidence
        .map((item) => item.text.trim())
        .filter(Boolean),
    ),
  ];
}

function technologyCount(analysis: QuestionAnalysis): number {
    const technologies = analysis.signals.evidence.filter(item => item.kind === "technology")
    .map(item => item.text.toLowerCase().replace(/\s+v?\d+(?:\.\d+)*$/, ""));

    return new Set(technologies).size;
}

function classifyTarget(input: QuestionInput, analysis: QuestionAnalysis): RoastTarget {
    const text = `${input.title}\n${input.body}`;
    const signals = analysis.signals;
    const hasCode = signals.hasCode || signals.hasInlineCode;
    const technologies = technologyCount(analysis);

    if (BAD_PRACTICE_PATTERN.test(text)) {
        return "bad-practice";
    }
    if (OVERCONFIDENCE_PATTERN.test(text)) {
        return "overconfidence";
    }
    if (hasCode && (signals.bodyLength >= 1500 || (technologies >= 4 && signals.tagCount >= 3))) {
        return "debugging-chaos";
    }
    if (BASIC_CONCEPT_PATTERN.test(text)) {
        return "basic-concept";
    }
    const missingDebuggingInfo = signals.mentionsFailures && (!hasCode || !signals.hasErrorMessage) && (analysis.problemScores["missing-context"] >= 50 || signals.genericTitleMatches.length > 0);
    if (missingDebuggingInfo) {
        return "missing-context";
    }
    const asksForExplanation = /^(?:how (?:does|do|is|are)|why\b|what\b|can\b)/i.test(input.title.trim());
    if (asksForExplanation && !signals.mentionsFailures && signals.bodyLength >= 80) {
        return "none";
    }
    if (analysis.problemScores["no-effort"] >= 50){
        return "no-effort";
    }
    return "none";
}

function severityFor(target: RoastTarget, analysis: QuestionAnalysis): number {
    switch (target) {
        case "basic-concept":
            return 8

        case "missing-context":
            return clamp(Math.max(70, analysis.problemScores["missing-context"], analysis.problemScores["no-code"], analysis.problemScores["no-error"], analysis.problemScores["vague-title"]) / 10, 1, 10);
        
        case "no-effort":
            return clamp(Math.max(4, analysis.problemScores["no-effort"] / 10), 1, 10);
            
        case "bad-practice":
            return 9;
        case "debugging-chaos":
            return 8;
        case "overconfidence":
            return 8

        case "none":
            return clamp((300 - analysis.context - analysis.effort - analysis.specificity) / 100, 1, 3)
    }
}

export function analyzeRoast(input: QuestionInput, analysis: QuestionAnalysis): RoastContext {
    const roastTarget = classifyTarget(input, analysis);
    const technology = analysis.signals.evidence.find(e => e.kind === "technology")?.text;
    const error = analysis.signals.evidence.find(e => e.kind === "error")?.text;
    const difficulty: RoastDifficulty = roastTarget === "basic-concept" ? "beginner" : "intermediate";

    return {
        questionTitle: input.title.trim(),
        questionBody: input.body,
        questionType: input.type,
        tags: [...input.tags],
        technology,
        topic: extractTopic(input.title),
        error,
        difficulty,
        roastTarget,
        severity: severityFor(roastTarget, analysis),
        hasCode: analysis.signals.hasCode || analysis.signals.hasInlineCode,
        hasError: analysis.signals.hasErrorMessage,
        hasAttemptedFix: analysis.signals.hasAttemptedFix,
        evidence: uniqueEvidence(analysis),
    }

}
