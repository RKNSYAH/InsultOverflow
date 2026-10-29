import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, expect, it, vi } from "vitest";
import Content from "../src/components/Content";
import type { PostRecord } from "../src/engine/types";

// Vitest 3 uses the classic JSX runtime when loading these components.
vi.stubGlobal("React", React);
afterAll(() => vi.unstubAllGlobals());

vi.mock("../src/repository/postRepository", () => ({
  getVoteState: () => 0,
  setVoteState: vi.fn(),
}));

it("shows the actual answer count and renders each answer as a separate row", () => {
  for (const count of [0, 1, 3]) {
    const post: PostRecord = {
      id: "layout-check",
      type: "howto",
      title: "Question for the layout check",
      body: "Question body.",
      tags: ["typescript"],
      createdAt: "2026-10-30T12:00:00.000Z",
      questionScore: 1,
      userQuestionVote: 0,
      userAnswerVotes: {},
      answers: Array.from({ length: count }, (_, index) => ({
        id: `answer-${index}`,
        body: `Answer ${index}.\n\nSecond paragraph.`,
        createdAt: "2026-10-30T12:00:00.000Z",
        score: index,
        author: "insultoverflow",
        persona: "genuinely-helpful",
      })),
    };
    const markup = renderToStaticMarkup(<Content post={post} />);

    expect(markup).toContain(`>${count} ${count === 1 ? "Answer" : "Answers"}</h2>`);
    expect(markup.match(/<article /g) ?? []).toHaveLength(count);
    expect(markup.includes("No answers yet.")).toBe(count === 0);
    for (const answer of post.answers) {
      expect(markup).toContain(`id="answer-${answer.id}"`);
    }
  }
});
