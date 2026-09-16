import { describe, expect, it } from "vitest";
import { PERSONAS, renderRoast } from "../src/personas/personas";
import { ROAST_TEMPLATES } from "../src/roast/roastTemplates";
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

const personas = [
  PERSONAS["genuinely-helpful"],
  PERSONAS.gatekeeper,
  PERSONAS["minimalist-sniper"],
  PERSONAS["confidently-wrong"],
];

describe("renderRoast", () => {
  it("renders a non-empty response for every starter persona", () => {
    for (const persona of personas) {
      expect(renderRoast(persona, plan, "all-personas").trim()).not.toBe("");
    }
  });

  it("is deterministic for the same plan, persona, and seed", () => {
    const persona = PERSONAS.gatekeeper;

    expect(renderRoast(persona, plan, "same-seed")).toBe(
      renderRoast(persona, plan, "same-seed"),
    );
  });

  it("uses a different delivery style for each persona", () => {
    const responses = personas.map((persona) =>
      renderRoast(persona, plan, "different-styles"),
    );

    expect(new Set(responses).size).toBe(personas.length);
  });

  it("keeps concrete plan context in each delivery", () => {
    for (const persona of personas) {
      expect(renderRoast(persona, plan, "context")).toMatch(/react|page/i);
    }
  });

  it("keeps the minimalist sniper shorter than the full responses", () => {
    const sniper = renderRoast(
      PERSONAS["minimalist-sniper"],
      plan,
      "length",
    );
    const helpful = renderRoast(PERSONAS["genuinely-helpful"], plan, "length");
    const gatekeeper = renderRoast(PERSONAS.gatekeeper, plan, "length");

    expect(sniper.length).toBeLessThan(helpful.length);
    expect(sniper.length).toBeLessThan(gatekeeper.length);
  });

  it("adds the plan guidance to the genuinely-helpful response", () => {
    const output = renderRoast(
      PERSONAS["genuinely-helpful"],
      plan,
      "guidance",
    );

    expect(output).toContain(plan.fakeAdvice);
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
    }
  });

  it("keeps light and harsh target templates distinct", () => {
    const light = ROAST_TEMPLATES["basic-concept"].light[0]({
      ...plan,
      tier: "light",
    });
    const harsh = ROAST_TEMPLATES["basic-concept"].harsh[0](plan);

    expect(light).not.toBe(harsh);
  });
});
