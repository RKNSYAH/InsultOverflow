import {
  choosePersona,
  renderRoast,
  type PersonaDefinition,
} from "../personas/personas";
import { stableScore } from "../engine/stableScore";
import { analyzeRoast } from "../roast/roastAnalyzer";
import { planRoast } from "../roast/roastPlanner";
import type {
  Answer,
  QuestionAnalysis,
  QuestionInput,
} from "../engine/types";

export function validateThread(
  answers: Answer[],
  selections: PersonaDefinition[],
): void {
  if (answers.length < 2 || answers.length > 3) {
    throw new Error(
      `Invalid number of answers: ${answers.length}. Expected 2 or 3.`,
    );
  }
  if (
    answers.length !== selections.length ||
    answers.some(
      (answer) => !selections.some((persona) => persona.id === answer.persona),
    )
  ) {
    throw new Error("Answers do not match the selected personas.");
  }

  if (
    new Set(answers.map((answer) => answer.persona)).size !== answers.length
  ) {
    throw new Error("A persona appeared twice.");
  }

  if (new Set(answers.map((answer) => answer.id)).size !== answers.length) {
    throw new Error("Answer IDs must be unique.");
  }

  if (
    answers.some(
      (answer) => !answer.body.trim() || !Number.isFinite(answer.score),
    )
  ) {
    throw new Error("Answers need text and finite scores.");
  }

  const hasUseful = answers.some((answer) =>
    selections.some(
      (persona) =>
        persona.id === answer.persona &&
        (persona.role === "useful" ||
          (persona.role === "mixed" && persona.usefulness >= 0.6)),
    ),
  );
  if (!hasUseful) {
    throw new Error("At least one useful answer is required.");
  }

  const wrongAnswer = answers.find(
    (answer) => answer.persona === "confidently-wrong",
  );
  if (
    wrongAnswer &&
    !answers.some((answer) => answer.score > wrongAnswer.score)
  ) {
    throw new Error(
      "The confidently-wrong answer must have a lower score than at least one other answer.",
    );
  }
}

function questionSeed(input: QuestionInput): string {
  return JSON.stringify({
    type: input.type,
    title: input.title.trim().replace(/\s+/g, " "),
    body: input.body.replace(/\r\n?/g, "\n").trim(),
    tags: [
      ...new Set(input.tags.map((tag) => tag.trim().toLowerCase())),
    ].sort(),
  });
}

export function generateAnswers(
  input: QuestionInput,
  analysis: QuestionAnalysis,
  threadId: string,
  createdAt: string,
): Answer[] {
  const seed = questionSeed(input);
  const selection = choosePersona({ input, analysis }, seed);
  const roastPlan = planRoast(analyzeRoast(input, analysis));

  const answers = selection.map((persona): Answer => {
    const renderSeed = `${seed}:${threadId}:${persona.id}`;

    return {
      id: `${threadId}:${persona.id}`,
      persona: persona.id,
      author: persona.id,
      createdAt,
      body: renderRoast(persona, roastPlan, `${renderSeed}:wording`),
      score: Math.round((persona.usefulness - 0.5) * 20) + stableScore(`${renderSeed}:score`, 0, 10),
    };
  });

  const wrongAnswer = answers.find(
    (answer) => answer.persona === "confidently-wrong",
  );
  if (wrongAnswer) {
    const maxScore = Math.max(
      ...answers
        .filter((answer) => answer !== wrongAnswer)
        .map((answer) => answer.score),
    );
    wrongAnswer.score = Math.min(wrongAnswer.score, maxScore - 1);
  }

  validateThread(answers, selection);

  return answers.sort((a, b) => b.score - a.score);
}
