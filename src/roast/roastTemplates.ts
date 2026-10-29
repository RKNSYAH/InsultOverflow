import { stableScore } from "../engine/stableScore";
import { findRoastScenario } from "./roastScenarios";
import type { RoastPlan, RoastSeverityTier, RoastTarget } from "./types";

export type RoastTemplate = (plan: RoastPlan, seed?: string) => string;

function pick<T>(items: readonly T[], seed: string): T {
  return items[stableScore(seed, 0, items.length - 1)];
}

function quoted(value: string): string {
  const text = value.replace(/\s+/g, " ").trim().slice(0, 160);
  return '"' + text.replace(/[\\`*_[\]<>#]/g, "\\$&") + '"';
}

function topic(plan: RoastPlan): string {
  return quoted(plan.references.topic || plan.references.questionTitle || "this question");
}

function technology(plan: RoastPlan): string {
  return plan.references.technology?.trim() || "the tool";
}

function seedFor(plan: RoastPlan, seed?: string): string {
  return seed ?? JSON.stringify([plan.target, plan.tier, plan.references]);
}

function missingDetails(plan: RoastPlan): string[] {
  if (!plan.evidence) return ["the smallest example", "the result you expected"];
  return [
    !plan.evidence.hasCode && "the code that fails",
    !plan.evidence.hasError && "the exact error or wrong output",
    !plan.evidence.hasAttemptedFix && "what you tried",
  ].filter((detail): detail is string => Boolean(detail));
}

function guidance(plan: RoastPlan): string {
  switch (plan.target) {
    case "basic-concept":
      return `Start with a small working example in the ${technology(plan)} docs. Change one thing and run it again.`;
    case "missing-context": {
      const missing = missingDetails(plan);
      return missing.length ? `Show us ${missing[0]}.` :
        "How do we get from running that to the result you're seeing?";
    }
    case "no-effort":
      return "Post what you tried and where it failed.";
    case "bad-practice":
      return "Explain what you're trying to do and why the usual solution won't work.";
    case "debugging-chaos":
      return "Copy the failure into a small example. Remove a piece, run it, and keep it removed if the same failure remains.";
    case "overconfidence":
      return `Make the smallest test that shows ${technology(plan)} behaving differently from its docs. Include the expected result.`;
    case "none":
      return plan.references.questionType === "practices" || plan.references.questionType === "general"
        ? "Give a concrete case and the tradeoff you care about. Compare the options against that case."
        : "Check the assumption you're asking about in a small example, and compare the result with what you expected.";
  }
}

function missingContextReply(plan: RoastPlan, seed: string): string {
  const { hasCode = false, hasError = false, hasAttemptedFix = false } = plan.evidence ?? {};
  const questions: string[][] = [];
  if (!hasCode) questions.push([
    "Post the code. I can't do much with 'help please' and whatever you remember it doing.",
    "Can you paste the bit that breaks? We're already guessing what you wrote before we even get to the bug.",
    "I'm going to need the code for this one. You left that part on your computer.",
  ]);
  if (!hasError) questions.push([
    "What does it actually do? Paste the error, or show the output if there isn't one. 'It doesn't work' could mean anything.",
    "Post the error. The actual text, please, before this turns into twenty replies asking what happened.",
    "You've told us it breaks. Fine. What happens when you run it?",
  ]);
  if (!hasAttemptedFix) questions.push([
    "Show what you tried. I need to know where you got stuck before I start suggesting things you've already done.",
    "What have you tried so far? Asking here doesn't count, before you type that.",
    "Post what you tried and what happened. You can leave the bit where you got annoyed out of it.",
  ]);
  if (!questions.length) return pick([
    "I've got the code and the error, but how do you get from one to the other? Walk me through what you ran.",
    "Can you give the steps to trigger it?\n\nI tried following the post and got as far as guessing what to click.",
  ], seed + ":steps");
  if (/\b(?:chatgpt|gpt)\b/i.test(plan.references.questionTitle + " " + (plan.references.questionBody ?? ""))) {
    if (!hasCode) questions.push([
      "You asked GPT, now you're asking us. Can one of you paste the fucking code?",
      "Paste what GPT gave you and say which bit doesn't work. 'I asked GPT' doesn't tell us what you're running.",
    ]);
    if (!hasError) questions.push([
      "What happened when you ran GPT's answer? Paste the error. We don't have your chat history.",
      "You can ask GPT again, but we're going to need to see what happened when you ran it.",
    ]);
  }
  return pick(pick(questions, seed + ":missing"), seed + ":wording");
}

function fallbackReply(plan: RoastPlan, seed: string): string {
  const harsh = plan.tier === "harsh";
  let replies: string[];
  switch (plan.target) {
    case "missing-context":
      return missingContextReply(plan, seed);
    case "basic-concept":
      replies = [
        harsh
          ? `There's a working example in the ${technology(plan)} docs. Run it before asking us to write you another one.`
          : `Try the working example in the ${technology(plan)} docs first. Which bit are you stuck on?`,
        harsh
          ? `You want help with ${topic(plan)} and you haven't even run the example. Do that bit yourself, then come back.`
          : `You're trying to do ${topic(plan)} before you've got the small example running. Start with that. Add the rest once it works.`,
        harsh
          ? `Open the ${technology(plan)} intro and run the damn example.\n\nFrom the start this time. You skipped half of it and asked us to fill in the gap.`
          : `Open the ${technology(plan)} intro and run the example.\n\nYes, from the start. Skipping to the part that looks like your app is how you got here.`,
      ];
      break;
    case "no-effort":
      replies = [
        "What have you tried? Paste that. At the moment you've given me the same assignment you were given.",
        harsh
          ? "You've posted the task and waited for someone to start it for you. Try something first, for fuck's sake."
          : "Have a go first, then post where you got stuck. It doesn't have to work.",
        "I'm missing the part where you tried to do it yourself.\n\nEven a broken attempt would help. We can work with that.",
      ];
      if (/\b(?:chatgpt|gpt)\b/i.test(plan.references.questionTitle + " " + (plan.references.questionBody ?? ""))) {
        replies = [
          "You asked GPT and it didn't work out. Okay, paste what it gave you and what happened when you ran it.",
          harsh
            ? "GPT didn't do your homework so now it's our turn? Post the code and the bit you're stuck on."
            : "Paste your attempt, including whatever GPT suggested. Which bit are you trying to understand?",
          "What did GPT give you?\n\nPut that here and tell us where it goes wrong. I can't debug your chat history.",
        ];
      }
      break;
    case "bad-practice":
      replies = [
        "Why do you need to do it this way? If there's a reason the usual approach won't work, put it in the question.",
        harsh
          ? "You're arguing for the workaround before you've explained what the fuck you need it for. Start with the problem."
          : "Back up a bit. What are you trying to do, before you settled on this workaround?",
        "I could answer how to do that, but then I'd have helped you build it.\n\nExplain the constraint first.",
      ];
      break;
    case "debugging-chaos":
      replies = [
        "Can you cut this down to the bit that fails? I don't need your whole app to find out why one function returns the wrong thing.",
        harsh
          ? "I got halfway through and forgot what the fuck we were debugging. Remove the bits that don't affect the bug and post what's left."
          : "Take things out until the bug goes away, then put the last thing back. Post that version.",
        "Which bit am I supposed to run?\n\nYou've included enough setup to keep me here until lunch. Try it in a smaller file first.",
      ];
      break;
    case "overconfidence":
      replies = [
        `Can you show a small test where ${technology(plan)} does the wrong thing? You seem sure it's broken, so that part should be easy.`,
        harsh
          ? `You've decided ${technology(plan)} is broken before checking your own code. Post the fucking test.`
          : `Check what the ${technology(plan)} docs say it should do, then show us where your result differs.`,
        `I had a bug like this in ${technology(plan)} too.\n\nIt was mine. Start there before you file the report.`,
      ];
      break;
    case "none":
      replies = [
        `For ${topic(plan)}, I'd try it in a small example and compare what happens with what you expected. Where do they start to differ?`,
        `${topic(plan)} needs a concrete example. What are you trying to choose between, and what would rule one option out?`,
        `I can follow ${topic(plan)} so far.\n\nShow the case you're unsure about. Someone will probably suggest rewriting the whole thing, but we can try this first.`,
      ];
      break;
  }
  return pick(replies, seed + ":reply");
}

function fullReply(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  return scenario ? pick(scenario.replies, seed + ":reply") : fallbackReply(plan, seed);
}

export function renderGatekeeper(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  const duplicate = scenario?.duplicate ?? `How do I get started with ${technology(plan)}?`;
  const objection = scenario?.objection ??
    `Your question concerns ${topic(plan)}; that one concerns installation. Same tag, though. Please search before posting.`;
  // A quoted title is an invented moderator joke, never a fabricated question URL.
  return pick([
    `Closed as duplicate of ${quoted(duplicate)}.\n\n${objection}`,
    `This question is off topic.\n\n${topic(plan)} belongs on the other site. If they send you back here, please don't mention my name.`,
    `Please explain how this differs from ${quoted(duplicate)}.\n\n${objection}\n\nEDIT: I closed it while you were explaining.`,
    `Too broad. Please narrow ${topic(plan)} to one question.\n\nEDIT: Now it is too specific to help future readers. Closed.`,
  ], seed + ":closure");
}

function sniper(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  if (scenario) return pick(scenario.snipers, seed + ":short");
  switch (plan.target) {
    case "missing-context":
      return missingContextReply(plan, seed);
    case "basic-concept":
      return `The ${technology(plan)} introduction covers the starting point. Scroll past the install command.`;
    case "no-effort":
      return `What have you tried for ${topic(plan)}? Apart from posting it.`;
    case "bad-practice":
      return `Before we discuss how to do ${topic(plan)}, explain why you need to.`;
    case "debugging-chaos":
      return `One failing example for ${topic(plan)}, please. I am on a lunch break.`;
    case "overconfidence":
      return `Show the test that proves ${technology(plan)} is broken. The word 'obviously' doesn't count.`;
    case "none":
      return `${topic(plan)} is a reasonable question. Give the moderators a minute to find a problem with it.`;
  }
}

function wrongReply(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  if (scenario) return pick(scenario.wrong, seed + ":wrong");
  return pick([
    `I solved ${topic(plan)} by adding a five-second delay.\n\nI haven't worked out why it helps. Please mark this accepted before somebody asks.`,
    `For ${topic(plan)}, rename the failing test to knownIssue.\n\nIt still fails, but now you predicted it. That counts as understanding the problem.`,
    `I had the same issue with ${technology(plan)}. It went away when I switched laptops.\n\nI was running a different project on that one, but you could still try it.`,
    `Print the expected answer before running ${topic(plan)}. If the real output disagrees, stop logging the real output.\n\nI've been green in CI since Tuesday.`,
  ], seed + ":wrong");
}

export function renderMeltdown(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  const stages = scenario?.rant ?? [
    `For ${topic(plan)}: ${guidance(plan)}`,
    "You change three things. The result changes. You change two back, but you can't remember which two. You post the new version under the old error.",
    "While I'm comparing the versions, you upload another one with a different filename. You say nothing else changed. I'm supposed to take your word for it because you won't post the diff.",
    "You tell me to use the final version. I ask which one. You send me a screenshot of the folder. I'm going outside.",
  ];
  const edit = pick([
    "EDIT: I ran your example. You keep replying that your example works. We appear to have finished helping each other.",
    "EDIT: I have turned off email notifications for this thread. That is the only fix I can confirm.",
    "EDIT: Someone has marked this as a duplicate of an answer I wrote before this problem existed.",
  ], seed + ":edit");
  return [...stages, edit].join("\n\n");
}

export function renderWarStory(plan: RoastPlan, seed: string): string {
  const scenario = findRoastScenario(plan);
  const story = scenario?.story ?? [
    `A mechanic asks what is wrong with your car. You hand him a note that says ${topic(plan)}. He asks to see the car.`,
    "You explain that the car is at home, but you can describe the noise. You type 'brrr'. A second mechanic arrives and suggests buying his favourite brand.",
    "The first mechanic still needs a way to check what happened. Include a concrete example and the result you're trying to understand. You can leave out the noise.",
  ];
  return [...story, pick([
    "I was going to write a shorter answer, but somebody asked for an analogy.",
    "The next reply will explain why I chose the wrong analogy. It will be longer.",
    "Someone below posted the steps. Scroll past this if you want to get anything done.",
  ], seed + ":story-end")].join("\n\n");
}

function templatesFor(target: RoastTarget): Record<RoastSeverityTier, RoastTemplate[]> {
  const templates = (tier: RoastSeverityTier): RoastTemplate[] => [
    (plan, seed) => fullReply({ ...plan, target, tier }, seedFor(plan, seed)),
  ];
  return { light: templates("light"), medium: templates("medium"), harsh: templates("harsh") };
}

export const ROAST_TEMPLATES = {
  "basic-concept": templatesFor("basic-concept"),
  "missing-context": templatesFor("missing-context"),
  "no-effort": templatesFor("no-effort"),
  "bad-practice": templatesFor("bad-practice"),
  "debugging-chaos": templatesFor("debugging-chaos"),
  overconfidence: templatesFor("overconfidence"),
  none: templatesFor("none"),
} satisfies Record<RoastTarget, Record<RoastSeverityTier, RoastTemplate[]>>;

const sniperTemplate: RoastTemplate = (plan, seed) => sniper(plan, seedFor(plan, seed));

export const SNIPER_TEMPLATES = {
  "basic-concept": [sniperTemplate],
  "missing-context": [sniperTemplate],
  "no-effort": [sniperTemplate],
  "bad-practice": [sniperTemplate],
  "debugging-chaos": [sniperTemplate],
  overconfidence: [sniperTemplate],
  none: [sniperTemplate],
} satisfies Record<RoastTarget, RoastTemplate[]>;

export const ABSURD_TEMPLATES: RoastTemplate[] = [
  (plan, seed) => wrongReply(plan, seedFor(plan, seed)),
];
