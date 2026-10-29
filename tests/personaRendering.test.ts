import { describe, expect, it } from "vitest";
import { PERSONAS, renderRoast } from "../src/personas/personas";
import type { RoastPlan } from "../src/roast/types";

const plan: RoastPlan = {
  target: "basic-concept",
  severity: 8,
  tier: "harsh",
  observation: "The asker needs help creating a React page.",
  attackAngle: "Mock the skipped beginner material.",
  jokeDirection: "Compare it to ignoring the documentation.",
  fakeAdvice: "Read the React introduction before trying to build a page.",
  references: {
    questionTitle: "How do I create a page in React?",
    technology: "React",
    topic: "creating a React page",
  },
};

const personas = Object.values(PERSONAS);

describe("renderRoast", () => {
  it("is deterministic for the same plan, persona, and seed", () => {
    const persona = PERSONAS.gatekeeper;

    expect(renderRoast(persona, plan, "same-seed")).toBe(
      renderRoast(persona, plan, "same-seed"),
    );
  });

  it("keeps the confidently-wrong persona away from legitimate guidance", () => {
    const output = renderRoast(
      PERSONAS["confidently-wrong"],
      plan,
      "wrong",
    );

    expect(output).not.toContain(plan.fakeAdvice);
    expect(output).not.toMatch(/read the react introduction/i);
  });

  it("does not render planner instructions as response text", () => {
    for (const persona of personas) {
      const output = renderRoast(persona, plan, "instructions");

      expect(output).not.toContain(plan.attackAngle);
      expect(output).not.toContain(plan.jokeDirection);
      expect(renderRoast(persona, {
        ...plan,
        fakeAdvice: "Suggest the user to stop coding and go work at a restaurant",
      }, "instructions")).not.toContain("Suggest the user");
    }
  });

});
