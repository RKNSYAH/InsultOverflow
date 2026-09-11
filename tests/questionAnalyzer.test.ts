import { describe, expect, it } from "vitest";
import { analyzeQuestion } from "../src/engine/analyzeQuestion";
import { extractQuestionSignals } from "../src/engine/questionSignals";
import { questionDumbness, questionScore } from "../src/engine/questionScore";
import { PERSONAS, STARTER_PERSONAS } from "../src/personas/personas";
import { stableScore } from "../src/engine/stableScore";
import type { QuestionInput } from "../src/engine/types";
import { clamp } from "../src/engine/utils";

const detailedQuestion: QuestionInput = {
  type: "howto",
  title: "React 19 state update renders stale data",
  body: `
    I am using React 19 and TypeScript. I read the documentation and
    I tried a functional update. Expected: the counter should increase. Instead,
    it stays at 0. The following error occurs: TypeError: the value is not updated.

    \`\`\`tsx
    setCount((current) => current + 1);
    \`\`\`
  `,
  tags: ["react", "typescript", "state"],
};

const vagueQuestion: QuestionInput = {
  type: "howto",
  title: "Please help, it doesn't work",
  body: "The app fails. It doesn't work and I do not know why.",
  tags: ["javascript"],
};

function printAnalysis(input: QuestionInput) {
  const analysis = analyzeQuestion(input);

  console.log(
    JSON.stringify(
      {
        input,
        analysis,
      },
      null,
      2,
    ),
  );

  return analysis;
}

describe("clamp", () => {
  it("rounds values and keeps them inside the default range", () => {
    expect(clamp(42.4)).toBe(42);
    expect(clamp(42.6)).toBe(43);
    expect(clamp(-10)).toBe(0);
    expect(clamp(120)).toBe(100);
  });

  it("supports a custom range", () => {
    expect(clamp(7.6, 0, 10)).toBe(8);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe("stableScore", () => {
  it("returns a repeatable value inside the requested range", () => {
    const first = stableScore("same question", 10, 20);

    expect(stableScore("same question", 10, 20)).toBe(first);
    expect(first).toBeGreaterThanOrEqual(10);
    expect(first).toBeLessThanOrEqual(20);
  });
});

describe("extractQuestionSignals", () => {
  it("detects useful technical evidence", () => {
    const signals = extractQuestionSignals(detailedQuestion);

    expect(signals).toEqual(
      expect.objectContaining({
        hasCode: true,
        mentionsFailures: true,
        hasErrorMessage: true,
        hasVersion: true,
        hasAttemptedFix: true,
        hasExpectedBehavior: true,
        hasActualBehavior: true,
      }),
    );
    expect(signals.genericTitleMatches).toEqual([]);
    expect(signals.effortMatches).toContain("tried");
    expect(signals.effortMatches).toContain("read-docs");
  });

  it("detects generic title language without treating every question word as vague", () => {
    const signals = extractQuestionSignals(vagueQuestion);

    expect(signals.genericTitleMatches).toEqual([
      "please-help",
      "doesnt-work",
    ]);
    expect(signals.mentionsFailures).toBe(true);
    expect(signals.hasCode).toBe(false);
    expect(signals.hasErrorMessage).toBe(false);
    expect(signals.hasAttemptedFix).toBe(false);
  });

  it("uses title evidence and distinguishes inline code from fenced code", () => {
    const signals = extractQuestionSignals({
      type: "tooling",
      title: "Vite build fails with TypeError",
      body: "The value is returned as `undefined`.",
      tags: ["vite"],
    });

    expect(signals.mentionsFailures).toBe(true);
    expect(signals.hasErrorMessage).toBe(true);
    expect(signals.hasInlineCode).toBe(true);
    expect(signals.hasCode).toBe(false);

    expect(
      extractQuestionSignals({
        type: "howto",
        title: "How can I format this?",
        body: "```ts\nconst value = 1;\n```",
        tags: ["typescript"],
      }).hasInlineCode,
    ).toBe(false);

    const analysis = analyzeQuestion({
      type: "tooling",
      title: "Vite build fails with TypeError",
      body: "The value is returned as `undefined`.",
      tags: ["vite"],
    });

    expect(analysis.problemScores["no-code"]).toBe(0);
    expect(analysis.problemScores["no-error"]).toBe(0);
  });
});

describe("analyzeQuestion", () => {
  it("prints and analyzes a detailed question", () => {
    const analysis = printAnalysis(detailedQuestion);

    expect(analysis.clarityScore).toBe(100);
    expect(analysis.context).toBe(100);
    expect(analysis.effort).toBe(100);
    expect(analysis.specificity).toBe(100);
    expect(analysis.primaryProblem).toBe("none");
  });

  it("prints and identifies the strongest problem in a vague question", () => {
    const analysis = printAnalysis(vagueQuestion);

    expect(analysis.clarityScore).toBe(20);
    expect(analysis.problemScores["vague-title"]).toBeGreaterThan(0);
    expect(analysis.problemScores["no-code"]).toBe(65);
    expect(analysis.problemScores["no-error"]).toBe(65);
    expect(analysis.primaryProblem).toBe("no-effort");
  });
});

describe("question scoring", () => {
  it("scores the vague question as dumber than the detailed question", () => {
    const analysis = analyzeQuestion(detailedQuestion);
    const detailedDumbness = questionDumbness(analysis);
    const vagueAnalysis = analyzeQuestion(vagueQuestion);
    const vagueDumbness = questionDumbness(vagueAnalysis);

    expect(detailedDumbness).toBeGreaterThanOrEqual(0);
    expect(vagueDumbness).toBeGreaterThan(detailedDumbness);
    expect(questionScore(vagueAnalysis)).toBeGreaterThan(
      questionScore(analysis),
    );
  });
});

describe("starter personas", () => {
  it("defines valid metadata and finite affinities for every starter persona", () => {
    const context = {
      input: vagueQuestion,
      analysis: analyzeQuestion(vagueQuestion),
    };

    for (const id of STARTER_PERSONAS) {
      const persona = PERSONAS[id];

      expect(persona.id).toBe(id);
      expect(persona.usefulness).toBeGreaterThanOrEqual(0);
      expect(persona.usefulness).toBeLessThanOrEqual(1);
      expect(persona.baseWeight).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(persona.affinity(context))).toBe(true);
      expect(persona.affinity(context)).toBeGreaterThanOrEqual(0);
    }
  });

  it("does not classify non-troubleshooting advice as having no effort", () => {
    const analysis = analyzeQuestion({
      type: "practices",
      title: "What is a good way to name functions?",
      body: "I want advice about naming functions consistently across a project.",
      tags: ["javascript"],
    });

    expect(analysis.problemScores["no-effort"]).toBe(0);
  });
});
