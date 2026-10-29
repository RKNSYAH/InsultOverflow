import { describe, expect, it } from "vitest";
import { analyzeQuestion } from "../src/engine/analyzeQuestion";
import type { QuestionInput } from "../src/engine/types";
import { PERSONAS, renderRoast } from "../src/personas/personas";
import { analyzeRoast } from "../src/roast/roastAnalyzer";
import { planRoast } from "../src/roast/roastPlanner";
import { findRoastScenario } from "../src/roast/roastScenarios";

const examples: QuestionInput[] = [
  {
    type: "howto",
    title: "How do I implement merge sort?",
    body: "I am learning sorting algorithms. I want to implement the merge step myself, not use a built-in sort function.",
    tags: ["algorithms"],
  },
  {
    type: "howto",
    title: "Regex match HTML opening tags except self-closing tags",
    body: "I need to match <p> and <a href=\"foo\"> but not <br />. I tried a regex and want to understand its limits.",
    tags: ["html", "regex"],
  },
  {
    type: "general",
    title: "How does OAuth 2 protect against replay attacks using a security token?",
    body: "The app gets an authorization code, exchanges it for an access token, and uses that token to make requests. What stops someone from copying the bearer token?",
    tags: ["oauth-2.0"],
  },
];

function planFor(input: QuestionInput) {
  return planRoast(analyzeRoast(input, analyzeQuestion(input)));
}

describe("forum answer voice", () => {
  it("answers the sorting task instead of treating the title as a broken-code noun", () => {
    const plan = planFor(examples[0]);
    for (let i = 0; i < 20; i++) {
      const output = renderRoast(PERSONAS["genuinely-helpful"], plan, String(i));
      expect(output).toMatch(/merge/i);
      expect(output).toMatch(/sorted|sort each/);
      expect(output).not.toMatch(/your .* question has code|smallest reproducible|no effort/i);
    }
  });

  it("gives the moderator a related but wrong duplicate without inventing a URL", () => {
    const outputs = Array.from({ length: 30 }, (_, i) =>
      renderRoast(PERSONAS.gatekeeper, planFor(examples[0]), String(i)),
    );
    expect(outputs.some((text) => /duplicate.*quicksort/is.test(text))).toBe(true);
    expect(outputs.some((text) => /off topic/i.test(text))).toBe(true);
    expect(outputs.every((text) => !/https?:|\]\(/.test(text))).toBe(true);
  });

  it("lets the maintainer escalate one HTML problem across paragraphs", () => {
    const output = renderRoast(PERSONAS["burnt-out-maintainer"], planFor(examples[1]), "rant");
    expect(output).toMatch(/^Use a parser/);
    expect(output).toContain("quoted >");
    expect(output).toContain("USE THE FUCKING PARSER");
    expect(output.split("\n\n").length).toBeGreaterThanOrEqual(4);
    expect(output).not.toMatch(/ZALGO|pony|Olaf/i);
  });

  it("treats an OAuth explanation as conceptual and keeps the analogy tied to token theft", () => {
    const plan = planFor(examples[2]);
    expect(plan.target).toBe("none");
    const story = renderRoast(PERSONAS["war-story-veteran"], plan, "hotel");
    expect(story).toMatch(/steals.*card/);
    expect(story).toContain("replay after theft");
    expect(story).not.toMatch(/missing code|smallest code|code that fails/);
    for (let i = 0; i < 20; i++) {
      const output = renderRoast(PERSONAS["genuinely-helpful"], plan, String(i));
      expect(output).toMatch(/bearer/i);
      expect(output).not.toMatch(/paste.*code|show.*error/i);
    }
  });

  it("finds the subject in the body when the title is vague, but prefers an explicit title", () => {
    const input = { ...examples[1], title: "Can someone explain this?", tags: [], body: "I am matching HTML opening tags with regex." };
    expect(findRoastScenario(planFor(input))?.id).toBe("html-regex");
    expect(findRoastScenario(planFor({ ...examples[0], body: "I already know HTML and regex. Now I am learning sorting." }))?.id).toBe("merge-sort");
  });

  it("does not request code and errors that were already supplied", () => {
    const plan = planFor(examples[0]);
    plan.target = "missing-context";
    plan.references = { questionTitle: "A widget fails", technology: "Widget" };
    plan.evidence = { hasCode: true, hasError: true, hasAttemptedFix: false };
    for (let i = 0; i < 20; i++) {
      const output = renderRoast(PERSONAS["genuinely-helpful"], plan, String(i));
      expect(output).toMatch(/what.*tried/i);
      expect(output).not.toMatch(/paste.*code|include.*error|no code/i);
    }
  });

  it("quotes unrecognized titles without turning them into Markdown links", () => {
    const plan = planFor({ type: "general", title: "[click](https://example.test)", body: "A question about a custom system.", tags: [] });
    const output = renderRoast(PERSONAS["genuinely-helpful"], plan, "quote");
    expect(output).toContain("\\[click\\]");
  });

  it("answers the vague GPT post without a title preamble or a checklist", () => {
    const plan = planFor({
      type: "howto",
      title: "help me please idk i ask gpt",
      body: "It doesn't work, I asked GPT. Help please.",
      tags: [],
    });
    const outputs = Array.from({ length: 40 }, (_, i) =>
      renderRoast(PERSONAS["genuinely-helpful"], plan, String(i)),
    );
    expect(outputs.every((text) => !text.includes("\n\n"))).toBe(true);
    expect(outputs.every((text) => !/About |For "|diagnosis|relevant details|so someone else can follow/i.test(text))).toBe(true);
    expect(outputs.some((text) => /GPT.*paste|paste.*GPT/i.test(text))).toBe(true);
  });

});
