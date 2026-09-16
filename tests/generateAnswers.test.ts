import { describe, expect, it } from "vitest";
import {
  generateAnswers,
  validateThread,
} from "../src/generator/generateAnswers";
import { analyzeQuestion } from "../src/engine/analyzeQuestion";
import { PERSONAS } from "../src/personas/personas";
import { analyzeRoast } from "../src/roast/roastAnalyzer";
import { planRoast } from "../src/roast/roastPlanner";
import type { Answer, QuestionInput } from "../src/engine/types";

const createdAt = "2026-09-10T00:00:00.000Z";

const vagueQuestion: QuestionInput = {
  type: "howto",
  title: "Please help, it doesn't work",
  body: "The app fails. It doesn't work and I do not know why.",
  tags: ["javascript"],
};

const detailedQuestion: QuestionInput = {
  type: "howto",
  title: "React state update renders stale data",
  body: [
    "I am using React 19 and TypeScript.",
    "I tried a functional update after reading the documentation.",
    "Expected: the counter should increase. Instead, it stays at 0.",
    "The following error occurs: TypeError: the value is not updated.",
    "```tsx",
    "setCount((current) => current + 1);",
    "```",
  ].join("\n\n"),
  tags: ["react", "typescript", "state"],
};

const toolingQuestion: QuestionInput = {
  type: "tooling",
  title: "Vite build fails with TypeError",
  body: "The value is returned as `undefined` when I run the build command.",
  tags: ["vite", "typescript"],
};

const practicesQuestion: QuestionInput = {
  type: "practices",
  title: "What is a good way to name functions?",
  body: "I want advice about naming functions consistently across a project.",
  tags: ["javascript"],
};

function printGeneratedThread(
  input: QuestionInput,
  threadId: string,
): Answer[] {
  const analysis = analyzeQuestion(input);
  const answers = generateAnswers(input, analysis, threadId, createdAt);

  console.log(
    [
      `\n=== ${threadId} ===`,
      "INPUT",
      JSON.stringify(input, null, 2),
      `\nPrimary problem: ${analysis.primaryProblem}`,
      ...answers.map((answer, index) =>
        [
          `\nANSWER ${index + 1}`,
          `Persona: ${answer.persona}`,
          `Score: ${answer.score}`,
          `ID: ${answer.id}`,
          "",
          answer.body,
        ].join("\n"),
      ),
    ].join("\n"),
  );

  return answers;
}

function expectValidThread(answers: Answer[], threadId: string): void {
  expect(answers.length).toBeGreaterThanOrEqual(2);
  expect(answers.length).toBeLessThanOrEqual(3);
  expect(new Set(answers.map((answer) => answer.persona)).size).toBe(
    answers.length,
  );
  expect(new Set(answers.map((answer) => answer.id)).size).toBe(
    answers.length,
  );
  expect(answers.every((answer) => answer.body.trim().length > 0)).toBe(true);
  expect(answers.every((answer) => Number.isFinite(answer.score))).toBe(true);
  expect(answers.every((answer) => answer.createdAt === createdAt)).toBe(true);
  expect(answers.every((answer) => answer.id.startsWith(`${threadId}:`))).toBe(
    true,
  );
  expect(answers.some((answer) => answer.persona === "genuinely-helpful")).toBe(
    true,
  );
  expect(
    answers.every(
      (answer, index) => index === 0 || answers[index - 1].score >= answer.score,
    ),
  ).toBe(true);

  const wrongAnswer = answers.find(
    (answer) => answer.persona === "confidently-wrong",
  );
  if (wrongAnswer) {
    expect(answers.some((answer) => answer.score > wrongAnswer.score)).toBe(
      true,
    );
  }
}

function makeAnswer(
  persona: Answer["persona"],
  id: string,
  score: number,
): Answer {
  return {
    id,
    body: "Generated test answer.",
    createdAt,
    score,
    author: persona,
    persona,
  };
}

describe("generateAnswers", () => {
  it.each([
    ["vague-question", vagueQuestion],
    ["detailed-question", detailedQuestion],
    ["tooling-question", toolingQuestion],
    ["practices-question", practicesQuestion],
  ] as const)("prints a generated %s thread", (name, input) => {
    const answers = printGeneratedThread(input, `print-${name}`);

    expectValidThread(answers, `print-${name}`);
  });

  it("produces the same thread for identical inputs and seeds", () => {
    const analysis = analyzeQuestion(vagueQuestion);

    const first = generateAnswers(
      vagueQuestion,
      analysis,
      "same-thread",
      createdAt,
    );
    const second = generateAnswers(
      vagueQuestion,
      analysis,
      "same-thread",
      createdAt,
    );

    expect(first).toEqual(second);
  });

  it("uses the roast planner when it renders generated answers", () => {
    const analysis = analyzeQuestion(vagueQuestion);
    const roastPlan = planRoast(analyzeRoast(vagueQuestion, analysis));
    if (!roastPlan.fakeAdvice) {
      throw new Error("Expected the roast planner to provide advice.");
    }
    const answers = generateAnswers(
      vagueQuestion,
      analysis,
      "roast-pipeline",
      createdAt,
    );
    const helpful = answers.find(
      (answer) => answer.persona === "genuinely-helpful",
    );

    expect(helpful?.body).toContain(roastPlan.fakeAdvice);
  });

  it("keeps the persona cast stable when the thread ID changes", () => {
    const analysis = analyzeQuestion(vagueQuestion);
    const first = generateAnswers(
      vagueQuestion,
      analysis,
      "thread-a",
      createdAt,
    );
    const second = generateAnswers(
      vagueQuestion,
      analysis,
      "thread-b",
      createdAt,
    );

    expect(first.map((answer) => answer.persona).sort()).toEqual(
      second.map((answer) => answer.persona).sort(),
    );
  });

  it("preserves invariants across many question-derived seeds", () => {
    const seenPersonas = new Set<string>();
    const answerCounts = new Set<number>();
    let confidentlyWrongCount = 0;

    for (let index = 0; index < 500; index++) {
      const input: QuestionInput = {
        ...vagueQuestion,
        title: `${vagueQuestion.title} - case ${index}`,
      };
      const answers = generateAnswers(
        input,
        analyzeQuestion(input),
        `seed-thread-${index}`,
        createdAt,
      );

      expectValidThread(answers, `seed-thread-${index}`);
      answerCounts.add(answers.length);
      answers.forEach((answer) => seenPersonas.add(answer.persona));
      if (answers.some((answer) => answer.persona === "confidently-wrong")) {
        confidentlyWrongCount++;
      }
    }

    expect(answerCounts).toEqual(new Set([2, 3]));
    expect(seenPersonas.has("confidently-wrong")).toBe(true);
    expect(confidentlyWrongCount).toBeGreaterThan(0);
  });
});

describe("validateThread", () => {
  const useful = PERSONAS["genuinely-helpful"];
  const mixed = PERSONAS.gatekeeper;
  const misleading = PERSONAS["confidently-wrong"];

  it("accepts a valid useful thread", () => {
    expect(() =>
      validateThread(
        [
          makeAnswer("genuinely-helpful", "answer-1", 5),
          makeAnswer("gatekeeper", "answer-2", 2),
        ],
        [useful, mixed],
      ),
    ).not.toThrow();
  });

  it.each([
    {
      name: "too few answers",
      answers: [makeAnswer("genuinely-helpful", "answer-1", 5)],
      selections: [useful],
    },
    {
      name: "duplicate personas",
      answers: [
        makeAnswer("genuinely-helpful", "answer-1", 5),
        makeAnswer("genuinely-helpful", "answer-2", 2),
      ],
      selections: [useful, mixed],
    },
    {
      name: "duplicate IDs",
      answers: [
        makeAnswer("genuinely-helpful", "same-id", 5),
        makeAnswer("gatekeeper", "same-id", 2),
      ],
      selections: [useful, mixed],
    },
    {
      name: "blank body",
      answers: [
        { ...makeAnswer("genuinely-helpful", "answer-1", 5), body: "  " },
        makeAnswer("gatekeeper", "answer-2", 2),
      ],
      selections: [useful, mixed],
    },
    {
      name: "nonfinite score",
      answers: [
        { ...makeAnswer("genuinely-helpful", "answer-1", 5), score: Number.NaN },
        makeAnswer("gatekeeper", "answer-2", 2),
      ],
      selections: [useful, mixed],
    },
    {
      name: "no useful answer",
      answers: [
        makeAnswer("gatekeeper", "answer-1", 5),
        makeAnswer("confidently-wrong", "answer-2", 2),
      ],
      selections: [mixed, misleading],
    },
    {
      name: "confidently wrong is top-voted",
      answers: [
        makeAnswer("genuinely-helpful", "answer-1", 2),
        makeAnswer("confidently-wrong", "answer-2", 2),
      ],
      selections: [useful, misleading],
    },
  ] as const)("rejects %s", ({ answers, selections }) => {
    expect(() => validateThread(answers, selections)).toThrow();
  });
});
