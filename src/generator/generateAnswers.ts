import { choosePersona, type PersonaDefinition } from "../personas/personas";
import { stableScore } from "../engine/stableScore";
import type {
  Answer,
  QuestionAnalysis,
  QuestionInput,
  QuestionProblem,
} from "../engine/types";

interface AnswerPlan {
  problem: QuestionProblem;
  observation: string;
  action: string;
}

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

function planAnswer(
  input: QuestionInput,
  analysis: QuestionAnalysis,
  index: number,
): AnswerPlan {
  const problems = (
    Object.entries(analysis.problemScores) as [QuestionProblem, number][]
  )
    .filter(([problem, severity]) => problem !== "none" && severity >= 30)
    .sort((a, b) => b[1] - a[1]);

  // Prefer different issues across answers when enough issues exist.
  const problem =
    problems.length > 0 ? problems[index % problems.length][0] : "none";

  switch (problem) {
    case "missing-context":
      return {
        problem,
        observation: "The setup and reproduction details are incomplete.",
        action:
          "List the steps another person can follow, including the input and observed result.",
      };

    case "no-code":
      return {
        problem,
        observation: "There is no code example to reproduce the failure.",
        action:
          "Include the smallest failing snippet and the values passed into it.",
      };

    case "no-error":
      return {
        problem,
        observation:
          "The failure is described without recognizable error details.",
        action:
          "If an error appears, paste its exact text; otherwise describe the incorrect result.",
      };

    case "no-effort":
      return {
        problem,
        observation:
          "The question gives little evidence of what has been tested.",
        action:
          "Describe one change you tried and whether it changed the result.",
      };

    case "vague-title":
      return {
        problem,
        observation: "The title does not clearly identify the specific issue.",
        action:
          "Rewrite the title to name the operation and its unexpected result.",
      };

    case "none":
      return {
        problem,
        observation:
          input.type === "howto"
            ? "There is enough detail to begin narrowing this down."
            : "The next step depends on the constraints behind the question.",
        action:
          input.type === "howto"
            ? "Reduce the example to one input and compare the expected and actual result after each step."
            : "State the main constraint and compare two concrete options against it.",
      };
  }
}

function renderAnswer(
  persona: PersonaDefinition,
  plan: AnswerPlan,
  seed: string,
): string {
  const variant = stableScore(seed, 0, 1);

  switch (persona.id) {
    case "genuinely-helpful":
      return [
        plan.observation,
        plan.action,
        variant === 0
          ? "That gives the next person something concrete to investigate."
          : "Keep the example small enough that someone else can repeat it.",
      ].join("\n\n");
    case "gatekeeper":
      return [
        variant === 0
          ? "We have a question. We are still negotiating the evidence."
          : "The reproduction steps appear to be an exercise for the reader.",
        plan.observation,
        plan.action,
      ].join("\n\n");

    case "minimalist-sniper":
      return `${plan.action}\n\n${
        variant === 0
          ? "Telepathy remains unsupported."
          : "The missing details are doing a lot of work here."
      }`;

    case "confidently-wrong":
      return variant === 0
        ? "Definitely a naming issue. Rename the project to final-final-fixed. The runtime respects confidence."
        : "This is caused by insufficient semicolons. Add one to the README so the compiler knows you mean business.";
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

  const answers = selection.map((persona, index): Answer => {
    const plan = planAnswer(input, analysis, index);
    const renderSeed = `${seed}:${threadId}:${persona.id}`;

    return {
      id: `${threadId}:${persona.id}`,
      persona: persona.id,
      author: persona.id,
      createdAt,
      body: renderAnswer(persona, plan, `${renderSeed}:wording`),
      score: stableScore(`${renderSeed}:votes`, -3, 12),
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
