import type { QuestionInput, QuestionSignals, QuestionEvidence } from "./types";

interface PatternRule {
  id: string;
  pattern: RegExp;
}

export const GENERIC_TITLE_RULES: PatternRule[] = [
  { id: "please-help", pattern: /\bplease help\b/i },
  { id: "not-working", pattern: /\b(?:it is|it's) not working\b/i },
  { id: "doesnt-work", pattern: /\bdoesn'?t work\b/i },
  { id: "urgent", pattern: /\b(?:urgent|asap)\b/i },
  { id: "any-ideas", pattern: /\bany ideas\b/i },
  { id: "what-is-wrong", pattern: /\bwhat is wrong\b/i },
];

export const EFFORT_RULES: PatternRule[] = [
  { id: "tried", pattern: /\bi (?:have )?tried\b/i },
  { id: "attempted", pattern: /\bi attempted\b/i },
  { id: "read-docs", pattern: /\bi read (?:the )?(?:docs|documentation)\b/i },
  {
    id: "according-to-docs",
    pattern: /\baccording to (?:the )?(?:docs|documentation)\b/i,
  },
];

function matchingRules(text: string, rules: PatternRule[]): string[] {
  return rules.filter((rule) => rule.pattern.test(text)).map((rule) => rule.id);
}

function hasInlineCode(text: string): boolean {
  const withoutFencedCode = text.replace(/```[\s\S]*?```/g, "");
  return /(?:^|[^`])`[^`\n]+`(?:[^`]|$)/.test(withoutFencedCode);
}

export function extractQuestionSignals(input: QuestionInput): QuestionSignals {
  const title = input.title;
  const body = input.body;
  const searchableText = `${title}\n${body}`;

  const prose = body.replace(/```[\s\S]*?```/g, "")

  const clauses = prose.split(/[\.\?!]\s+/).map((clause) => clause.trim()).filter(Boolean);

  const titleMatches = GENERIC_TITLE_RULES.filter(
    (rule) => rule.pattern.test(title),
  );

  const effortMatches = EFFORT_RULES.filter(
    (rule) => rule.pattern.test(prose),
  );

  const expected = clauses.find(
    (text) => /\b(?:expected|should|supposed to)\b/i.test(text),
  );

  const actual = clauses.find(
    (text) => /\b(?:instead|actually|but it|returns?|shows?)\b/i.test(text),
  );

  const attempt = clauses.find(
    (text) => effortMatches.some((rule) => rule.pattern.test(text)),
  );

  const errorPatern = /\b(?:TypeError|ReferenceError|SyntaxError|Exception|Traceback|stack trace)\b|error:\s*\S/i;

  const error = (errorPatern.test(title) ? title : undefined) ?? clauses.find((text) => errorPatern.test(text));

  const evidence: QuestionEvidence[] = [];

  if (attempt) {
    evidence.push({
      kind: "attempt",
      text: attempt,
      source: "body",
    });
  }

  if (expected) {
    evidence.push({
      kind: "expected",
      text: expected,
      source: "body",
    });
  }

  if (actual) {
    evidence.push({
      kind: "actual",
      text: actual,
      source: "body",
    });
  }

  if (titleMatches.length > 0) {
    evidence.push({
      kind: "generic-title",
      text: title,
      source: "title",
    });
  }
  
  if (error) {
    evidence.push({
      kind: "error",
      text: error,
      source: error === title ? "title" : "body",
    });
  }

  if (titleMatches.length > 0) {
    evidence.push({
      kind: "generic-title",
      text: title,
      source: "title",
    });
  }

  const technologyPattern = /\b(?:react|typescript|javascript|vite|node(?:\.js)?|python)\b(?:\s+v?\d+(?:\.\d+)*)?/gi;

  const sources = [
    { text: title, source: "title" as const },
    { text: prose, source: "body" as const },
    ...input.tags.map((text) => ({
      text,
      source: "tag" as const,
    })),
  ];

  const seenTechnologies = new Set<string>();

  for (const { text, source } of sources) {
    let match: RegExpExecArray | null;
    const regex = new RegExp(technologyPattern);
    const key = text.toLowerCase();

    if (seenTechnologies.has(key)) {
      continue;
    }
    while ((match = regex.exec(text)) !== null) {
      evidence.push({
        kind: "technology",
        text: match[0],
        source,
      });
      seenTechnologies.add(match[0].toLowerCase());
    }
  }


  return {
    titleLength: title.length,
    bodyLength: body.length,
    tagCount: input.tags.length,
    hasCode: /```[\s\S]*?```/.test(body),
    hasInlineCode: hasInlineCode(body),
    mentionsFailures:
      /\b(?:error|exception|fails?|failed|not working|doesn'?t work)\b/i.test(
        searchableText,
      ),
    hasErrorMessage:
      /\b(?:TypeError|ReferenceError|SyntaxError|Exception|Traceback|stack trace)\b|error:\s*\S/i.test(
        searchableText,
      ),
    hasVersion: /\b(?:node|python|react|typescript|vite)\s+v?\d+(?:\.\d+)*/i.test(
      searchableText,
    ),
    hasAttemptedFix: EFFORT_RULES.some((rule) => rule.pattern.test(body)),
    hasExpectedBehavior: /\b(?:expected|should|supposed to)\b/i.test(body),
    hasActualBehavior: /\b(?:instead|actually|but it|returns?|shows?)\b/i.test(
      body,
    ),

    genericTitleMatches: matchingRules(title, GENERIC_TITLE_RULES),
    effortMatches: matchingRules(body, EFFORT_RULES),

    evidence
  };
}

