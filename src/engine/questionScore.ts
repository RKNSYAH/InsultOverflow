import type { QuestionInput } from "../engine/types";

const VAGUE_PATTERNS = [
  /\bhow do i\b/i,
  /\bhow to\b/i,
  /\bplease help\b/i,
  /\bit('s| is) not working\b/i,
  /\bdoesn'?t work\b/i,
  /\bwhy (is|does)\b/i,
  /\bhelp me\b/i,
  /\burgent\b/i,
  /\basap\b/i,
  /\bany ideas\b/i,
  /\bcan someone\b/i,
  /\bwhat is wrong\b/i,
  /\berror\b/i,
];

const EFFORT_PATTERNS = [
  /\bi tried\b/i,
  /\bi have tried\b/i,
  /\bi read\b/i,
  /\bdocumentation\b/i,
  /\bdocs?\b/i,
  /\bstack trace\b/i,
  /\berror message\b/i,
  /```[\s\S]*?```/, // markdown code block
  /\b(version|python \d|node \d|react \d)\b/i,
];

export function questionDumbness(input: QuestionInput) {
    const text = `${input.title} ${input.body}`.trim();
    const body = input.body.trim();
    let dumbness = 0;
    const typeScore = {
        howto: 1,
        tooling: 2,
        practices: 3,
        general: 4,
    };
    dumbness += typeScore[input.type];

    const vagueMatches = VAGUE_PATTERNS.filter((pattern) =>
        pattern.test(text),
    ).length;
    dumbness += vagueMatches * 6;

    // Low-information signals.
    if (body.length < 100) dumbness += 20;
    else if (body.length < 300) dumbness += 10;
    if (input.tags.length <= 1) dumbness += 5;
    if (!/[?.!]/.test(text)) dumbness += 3;
    if (/!{2,}|\?{2,}/.test(text)) dumbness += 5;
    if (/\b(pls|plz|halp|idk|bro|please|beg)\b/i.test(text)) dumbness += 4;
    if (/^[A-Z\s\d?!]+$/.test(input.title.trim())) dumbness += 8;

    const effortMatches = EFFORT_PATTERNS.filter((pattern) =>
        pattern.test(text),
    ).length;
    dumbness -= effortMatches * 6;

    return Math.max(0, Math.min(dumbness, 100));
    
}

export function questionScore(input: QuestionInput) {
    const dumbness = questionDumbness(input);
    return Math.round(dumbness / 10);
}