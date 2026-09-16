import { describe, expect, it } from "vitest";
import { planRoast } from "../src/roast/roastPlanner";
import type {
  RoastContext,
  RoastSeverityTier,
  RoastTarget,
} from "../src/roast/types";

const baseContext: RoastContext = {
  questionTitle: "React 19 state update renders stale data",
  technology: "React 19",
  topic: "state updates",
  error: "TypeError: the value is not updated",
  difficulty: "intermediate",
  roastTarget: "none",
  severity: 4,
  hasCode: true,
  hasError: true,
  hasAttemptedFix: true,
  evidence: ["tried a functional update", "read the documentation"],
};

function contextFor(target: RoastTarget): RoastContext {
  return { ...baseContext, roastTarget: target };
}

function expectCompletePlan(context: RoastContext): void {
  const plan = planRoast(context);

  expect(plan.target).toBe(context.roastTarget);
  expect(plan.severity).toBeGreaterThanOrEqual(1);
  expect(plan.severity).toBeLessThanOrEqual(10);
  expect(["light", "medium", "harsh"] satisfies RoastSeverityTier[]).toContain(
    plan.tier,
  );
  expect(plan.observation.trim()).not.toBe("");
  expect(plan.attackAngle.trim()).not.toBe("");
  expect(plan.jokeDirection.trim()).not.toBe("");
  expect(plan.references.questionTitle).toBe(context.questionTitle);
}

describe("planRoast", () => {
  it.each<RoastTarget>([
    "basic-concept",
    "missing-context",
    "no-effort",
    "bad-practice",
    "debugging-chaos",
    "overconfidence",
    "none",
  ])("creates a complete %s roast plan", (target) => {
    expectCompletePlan(contextFor(target));
  });

  it("preserves useful React context for persona renderers", () => {
    const plan = planRoast(contextFor("overconfidence"));

    expect(plan.references).toMatchObject({
      questionTitle: "React 19 state update renders stale data",
      technology: "React 19",
      topic: "state updates",
      error: "TypeError: the value is not updated",
    });
  });

  it.each([
    [1, "light"],
    [3, "light"],
    [4, "medium"],
    [7, "medium"],
    [8, "harsh"],
    [10, "harsh"],
  ] as const)("maps severity %i to the %s tier", (severity, tier) => {
    const plan = planRoast({ ...contextFor("bad-practice"), severity });

    expect(plan.severity).toBe(severity);
    expect(plan.tier).toBe(tier);
  });

  it.each([
    [-10, 1],
    [0, 1],
    [11, 10],
    [99, 10],
  ] as const)("clamps severity %i to %i", (severity, expectedSeverity) => {
    const plan = planRoast({ ...contextFor("no-effort"), severity });

    expect(plan.severity).toBe(expectedSeverity);
  });

  it("keeps a high-effort question playful even when its supplied severity is high", () => {
    const plan = planRoast({ ...contextFor("none"), severity: 10 });

    expect(plan.tier).toBe("light");
    expect(plan.fakeAdvice).toBeUndefined();
  });

  it("asks for every missing debugging detail instead of giving generic advice", () => {
    const plan = planRoast({
      questionTitle: "Please help it doesn't work",
      technology: "JavaScript",
      difficulty: "beginner",
      roastTarget: "missing-context",
      severity: 9,
      hasCode: false,
      hasError: false,
      hasAttemptedFix: false,
      evidence: [],
    });

    expect(plan.fakeAdvice).toMatch(/code|snippet/i);
    expect(plan.fakeAdvice).toMatch(/error/i);
    expect(plan.fakeAdvice).toMatch(/tried|attempt/i);
  });

  it("does not ask for information that the asker already supplied", () => {
    const plan = planRoast({
      ...contextFor("missing-context"),
      hasCode: true,
      hasError: true,
      hasAttemptedFix: false,
    });

    expect(plan.fakeAdvice).toMatch(/tried|attempt/i);
    expect(plan.fakeAdvice).not.toMatch(/code|snippet/i);
    expect(plan.fakeAdvice).not.toMatch(/error/i);
  });

  it("does not mutate the analyzed roast context", () => {
    const context = contextFor("debugging-chaos");
    const original = structuredClone(context);

    planRoast(context);

    expect(context).toEqual(original);
  });
});
