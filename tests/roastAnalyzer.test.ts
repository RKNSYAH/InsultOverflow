import { describe, expect, it } from "vitest";
import { analyzeQuestion } from "../src/engine/analyzeQuestion";
import type { QuestionInput } from "../src/engine/types";
import { analyzeRoast } from "../src/roast/roastAnalyzer";

function analyze(input: QuestionInput) {
  return analyzeRoast(input, analyzeQuestion(input));
}

describe("analyzeRoast", () => {
  it("recognizes a basic React question as a beginner concept roast", () => {
    const context = analyze({
      type: "howto",
      title: "How do I create a page in React?",
      body: "I am new to React and need to create a page.",
      tags: ["react"],
    });

    expect(context.roastTarget).toBe("basic-concept");
    expect(context.difficulty).toBe("beginner");
    expect(context.technology).toBe("React");
    expect(context.topic).toBeTruthy();
    expect(context.severity).toBeGreaterThanOrEqual(7);
  });

  it("prioritizes missing context over lack of effort for a vague debugging question", () => {
    const context = analyze({
      type: "howto",
      title: "Please help it doesn't work",
      body: "The app fails and I do not know why.",
      tags: ["javascript"],
    });

    expect(context.roastTarget).toBe("missing-context");
    expect(context.severity).toBeGreaterThanOrEqual(7);
    expect(context.hasCode).toBe(false);
    expect(context.hasError).toBe(false);
    expect(context.hasAttemptedFix).toBe(false);
  });

  it("preserves evidence while treating a detailed React debugging question fairly", () => {
    const input: QuestionInput = {
      type: "howto",
      title: "React 19 state update renders stale data",
      body: [
        "I am using React 19 and TypeScript.",
        "I read the documentation and tried a functional update.",
        "Expected: the counter should increase. Instead, it stays at 0.",
        "TypeError: the value is not updated.",
        "```tsx",
        "setCount((current) => current + 1);",
        "```",
      ].join("\n\n"),
      tags: ["react", "typescript", "state"],
    };

    const context = analyze(input);

    expect(context.roastTarget).toBe("none");
    expect(context.severity).toBeLessThanOrEqual(3);
    expect(context.technology).toBe("React 19");
    expect(context.error).toContain("TypeError");
    expect(context.hasCode).toBe(true);
    expect(context.hasError).toBe(true);
    expect(context.hasAttemptedFix).toBe(true);
    expect(context.evidence.length).toBeGreaterThan(0);
  });

  it("flags plaintext password storage as bad practice", () => {
    const context = analyze({
      type: "practices",
      title: "Why should I not store passwords in plaintext?",
      body: "My application stores each user's password directly in the database.",
      tags: ["security", "javascript"],
    });

    expect(context.roastTarget).toBe("bad-practice");
    expect(context.severity).toBeGreaterThanOrEqual(8);
  });

  it("recognizes an unscoped multi-technology code dump as debugging chaos", () => {
    const context = analyze({
      type: "tooling",
      title: "Everything breaks when I deploy",
      body: [
        "React, Vite, Node.js, Python, and TypeScript all stopped working.",
        "```tsx",
        "// 250 lines copied from several unrelated files",
        "const result = await fetch('/api');",
        "```",
        "```py",
        "print('also broken')",
        "```",
        "I changed many things and now nothing works.",
      ].join("\n\n"),
      tags: ["react", "vite", "node", "python", "typescript"],
    });

    expect(context.roastTarget).toBe("debugging-chaos");
    expect(context.severity).toBeGreaterThanOrEqual(7);
    expect(context.evidence.filter((item) => /react|vite|node|python|typescript/i.test(item))).not.toHaveLength(0);
  });

  it("recognizes an unsupported claim that JavaScript is broken as overconfidence", () => {
    const context = analyze({
      type: "howto",
      title: "Why is JavaScript broken because my loop does not work?",
      body: "JavaScript is clearly broken. My loop should work.",
      tags: ["javascript"],
    });

    expect(context.roastTarget).toBe("overconfidence");
    expect(context.severity).toBeGreaterThanOrEqual(7);
    expect(context.technology).toBe("JavaScript");
  });

  it("does not mutate the input or its existing question analysis", () => {
    const input: QuestionInput = {
      type: "howto",
      title: "Please help it doesn't work",
      body: "The app fails and I do not know why.",
      tags: ["javascript"],
    };
    const questionAnalysis = analyzeQuestion(input);
    const originalInput = structuredClone(input);
    const originalAnalysis = structuredClone(questionAnalysis);

    analyzeRoast(input, questionAnalysis);

    expect(input).toEqual(originalInput);
    expect(questionAnalysis).toEqual(originalAnalysis);
  });
});
