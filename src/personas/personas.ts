import { stableScore } from "../engine/stableScore";
import type { QuestionAnalysis, QuestionInput } from "../engine/types";

export const STARTER_PERSONAS = [
  "genuinely-helpful",
  "gatekeeper",
  "minimalist-sniper",
  "confidently-wrong",
] as const;

export type StarterPersona = (typeof STARTER_PERSONAS)[number];

export interface PersonaContext {
  input: QuestionInput;
  analysis: QuestionAnalysis;
}

export interface PersonaDefinition {
  id: StarterPersona;
  role: "useful" | "mixed" | "comic" | "misleading";
  style: "direct" | "review" | "terse" | "assertive";
  usefulness: number;
  baseWeight: number;
  affinity: (context: PersonaContext) => number;
}

export const PERSONAS = {
  "genuinely-helpful": {
    id: "genuinely-helpful",
    role: "useful",
    style: "direct",
    usefulness: 1,
    baseWeight: 40,
    affinity: ({ analysis }) =>
      analysis.context * 0.25 + analysis.effort * 0.25,
  },
  gatekeeper: {
    id: "gatekeeper",
    role: "mixed",
    style: "review",
    usefulness: 0.5,
    baseWeight: 15,
    affinity: ({ analysis }) =>
      Math.max(
        analysis.problemScores["missing-context"],
        analysis.problemScores["vague-title"],
      ),
  },
  "minimalist-sniper": {
    id: "minimalist-sniper",
    role: "mixed",
    style: "terse",
    usefulness: 0.4,
    baseWeight: 10,
    affinity: ({ analysis }) =>
      analysis.signals.bodyLength <= 200
        ? Math.max(...Object.values(analysis.problemScores))
        : 10,
  },
  "confidently-wrong": {
    id: "confidently-wrong",
    role: "misleading",
    style: "assertive",
    usefulness: 0,
    baseWeight: 5,
    affinity: ({ analysis }) => analysis.problemScores["vague-title"] * 0.2,
  },
} satisfies Record<StarterPersona, PersonaDefinition>;

function personaScore(
  persona: PersonaDefinition,
  context: PersonaContext,
): number {
  return Math.max(0, persona.baseWeight + persona.affinity(context));
}

function pickWeight(
  candidates: PersonaDefinition[],
  weightFor: (persona: PersonaDefinition) => number,
  seed: string,
): PersonaDefinition {
  if (candidates.length === 0) {
    throw new Error("No candidates to pick from");
  }
  const weights = candidates.map(weightFor);
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total <= 0) {
    return candidates[stableScore(seed, 0, candidates.length - 1)];
  }
  let remaining = (stableScore(seed, 0, 999_999) / 1_000_000) * total;
  for (let i = 0; i < candidates.length; i++) {
    remaining -= weights[i];
    if (remaining <= 0) {
      return candidates[i];
    }
  }

  // Fallback in case of rounding errors
  return candidates[candidates.length - 1];
}

export function choosePersona(
  context: PersonaContext,
  seed: string,
): PersonaDefinition[] {
  const pool: PersonaDefinition[] = Object.values(PERSONAS);
  const count = stableScore(`${seed}:count`, 2, 3);

  const anchors = pool.filter(
    (persona) =>
      persona.role === "useful" ||
      (persona.role === "mixed" && persona.usefulness >= 0.6),
  );
  const selected = [
    pickWeight(
      anchors,
      (persona) => personaScore(persona, context),
      `${seed}:anchor`,
    ),
  ];

  while (selected.length < count) {
    const candidates = pool.filter(
      (persona) => !selected.some((chosen) => chosen.id === persona.id),
    );

    const next = pickWeight(
      candidates,
      (persona) => {
        let weight = personaScore(persona, context);
        if (selected.some((chosen) => chosen.style === persona.style)) {
          weight *= 0.5;
        }
        return weight;
      },
      `${seed}:slot:${selected.length}`,
    );
    selected.push(next);
  }

  return selected;
}
