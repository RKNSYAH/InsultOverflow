import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterAll, expect, it, vi } from "vitest";
import Header from "../src/components/Header";
import HistoryPage from "../src/pages/HistoryPage";

// Vitest 3 uses the classic JSX runtime when loading these components.
vi.stubGlobal("React", React);
afterAll(() => vi.unstubAllGlobals());

vi.mock("../src/repository/postRepository", () => ({
  listPosts: () => [{
    id: "saved-question",
    title: "React component does not update",
    body: "The state remains unchanged after clicking.",
    tags: ["typescript"],
    createdAt: "2026-10-30T12:00:00.000Z",
    questionScore: -2,
    userQuestionVote: 1,
    answers: [],
  }],
}));

it("searches saved titles, bodies, and tags and keeps a usable empty result", () => {
  for (const query of ["", "  ", "REACT", "unchanged", "TypeScript", "no-match"]) {
    const markup = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/history?q=${encodeURIComponent(query)}`]}>
        <Header />
        <HistoryPage />
      </MemoryRouter>,
    );

    expect(markup).toContain('role="search"');
    expect(markup).toContain('action="/history"');
    expect(markup).toContain('href="/about"');
    expect(markup).toContain('href="/products"');
    expect(markup).toContain('href="/stack"');
    expect(markup).toContain("Stack Internal");
    if (query === "no-match") {
      expect(markup).not.toContain('href="/questions/saved-question"');
      expect(markup).toContain("No matching questions");
      expect(markup).toContain("View all questions");
    } else {
      expect(markup).toContain('href="/questions/saved-question"');
      expect(markup).toContain("-1 votes");
    }
  }
});
