import { stableScore } from "../engine/stableScore";
import type { RoastPlan, RoastSeverityTier, RoastTarget } from "./types";

export type RoastTemplate = (plan: RoastPlan) => string;

type TextPiece = (plan: RoastPlan) => string;

interface RoastBank {
  intros: readonly TextPiece[];
  attacks: readonly TextPiece[];
  endings: Record<RoastSeverityTier, readonly TextPiece[]>;
}

function subject(plan: RoastPlan): string {
  return (
    plan.references.topic ??
    plan.references.technology ??
    plan.references.questionTitle
  );
}

function technology(plan: RoastPlan): string {
  return plan.references.technology ?? "the computer";
}

function planKey(plan: RoastPlan): string {
  return [
    plan.target,
    plan.tier,
    plan.severity,
    plan.references.questionTitle,
    plan.references.technology ?? "",
    plan.references.topic ?? "",
    plan.references.error ?? "",
  ].join("|");
}

function pickPiece(
  pieces: readonly TextPiece[],
  plan: RoastPlan,
  salt: string,
): string {
  return pieces[
    stableScore(planKey(plan) + ":" + salt, 0, pieces.length - 1)
  ](plan);
}

const ROAST_BANKS = {
  "basic-concept": {
    intros: [
      (plan) =>
        subject(plan) +
        " is the first bump in the road, and you hit it at full speed.",
      (plan) =>
        "You got stuck on " +
        subject(plan) +
        ". The beginner guide covers that before the fun parts.",
      (plan) =>
        "The docs explain " +
        subject(plan) +
        " in plain English. You brought the confusion anyway.",
      (plan) =>
        "You treated " +
        subject(plan) +
        " like dark magic when it is basic setup.",
      (plan) =>
        "This " +
        subject(plan) +
        " question belongs five minutes into a tutorial.",
    ],
    attacks: [
      () => "You want a stranger to type the first search result into your editor.",
      () => "You skipped the lesson, then filed a support ticket with the internet.",
      () => "A tutorial would save you more time than this post stole from everyone.",
      () => "You need to learn the tool before you try to make it do tricks.",
      () => "The search bar did not fail you. You avoided it.",
    ],
    endings: {
      light: [
        () => "Read the intro, try it, then show the part that breaks.",
        () => "Do the first tutorial before you open another thread.",
        () => "Start with the docs and bring back a real snag.",
      ],
      medium: [
        () => "Do the tutorial, for fuck's sake.",
        () => "Stop making strangers carry your first ten minutes of work.",
        () => "Read the docs before you ask us to read them to you.",
      ],
      harsh: [
        () => "Quit treating basic syntax like a personal attack. Learn it first.",
        () => "You skipped the ramp and drove straight into the wall.",
        () => "Close the editor, open the tutorial, and stop making your ignorance a group project.",
      ],
    },
  },
  "missing-context": {
    intros: [
      (plan) =>
        "You posted " +
        subject(plan) +
        " like everyone else can see your screen.",
      (plan) =>
        "Your " +
        subject(plan) +
        " post has the code, error, and steps removed from it.",
      (plan) =>
        "You described " +
        subject(plan) +
        " with enough detail to prove that a problem happened somewhere.",
      (plan) =>
        "You handed us " +
        subject(plan) +
        " wrapped in fog and asked for a fix.",
      (plan) =>
        "You gave " +
        subject(plan) +
        " the classic 'it does not work' treatment.",
    ],
    attacks: [
      () => "Nobody can debug a blank space.",
      () => "You expect an answer from vibes, crumbs, and a title.",
      () => "The code and error are not optional decorations.",
      () => "You made the reader guess the setup, the input, and the failure.",
      () => "You posted a symptom and hid the patient.",
    ],
    endings: {
      light: [
        () => "Paste the smallest code, the exact error, and what you expected.",
        () => "Show the input, output, error, and one thing you tried.",
        () => "Give someone enough details to repeat the problem.",
      ],
      medium: [
        () => "Bring code and the exact error. Telepathy is not part of the site.",
        () => "Stop making people play detective because you could not paste a snippet.",
        () => "The missing details are your job, not our fucking scavenger hunt.",
      ],
      harsh: [
        () => "This post is useless until you include the code, error, and steps. Fix it.",
        () => "You threw the evidence away, then asked the jury for a verdict.",
        () => "Nobody owes you a remote viewing session for your broken app.",
      ],
    },
  },
  "no-effort": {
    intros: [
      (plan) =>
        "You asked about " +
        subject(plan) +
        " before trying the first obvious search.",
      (plan) =>
        subject(plan) +
        " has an answer on the first page of a search. You skipped that page.",
      (plan) =>
        "Your " +
        subject(plan) +
        " question reads like you saw work and looked for a volunteer.",
      (plan) =>
        "You opened a thread about " +
        subject(plan) +
        " with no sign that you touched the problem first.",
      (plan) =>
        "This " +
        subject(plan) +
        " post has the energy of homework slid across a desk.",
    ],
    attacks: [
      () => "Stack Overflow is not a code vending machine.",
      () => "Asking first and thinking later is a slow way to learn.",
      () => "You made your first attempt somebody else's chore.",
      () => "You want a copy-paste fix without the part where you understand it.",
      () => "Your keyboard has a search key. Use the damn thing.",
    ],
    endings: {
      light: [
        () => "Try one approach and say what happened.",
        () => "Search it, test it, then ask about the part that fails.",
        () => "Show one attempt before you ask for a replacement brain.",
      ],
      medium: [
        () => "Do your homework before you ask the room to do it for you.",
        () => "Try something first. Failure is allowed. Laziness is boring.",
        () => "Use the search bar before you rent out space in someone else's head.",
      ],
      harsh: [
        () => "You outsourced the first thought and called the vacancy a question.",
        () => "Put in ten minutes before you dump your task on strangers, you lazy fuck.",
        () => "Nobody signed up to be your unpaid autocomplete.",
      ],
    },
  },
  "bad-practice": {
    intros: [
      (plan) =>
        "Your plan for " +
        subject(plan) +
        " looks built to create a mess you cannot explain later.",
      (plan) =>
        "You chose a bad way to handle " +
        subject(plan) +
        " and now want strangers to bless it.",
      (plan) =>
        "This " +
        subject(plan) +
        " approach turns a small task into future cleanup.",
      (plan) =>
        "You found the sketchiest route through " +
        subject(plan) +
        " and hit the gas.",
      (plan) =>
        "Your " +
        subject(plan) +
        " plan leaves the door open and calls it convenience.",
    ],
    attacks: [
      () => "The warning signs were clear. You treated them like suggestions.",
      () => "This is how people create an outage and call it a learning experience.",
      () => "You are one copy-paste away from making your own life worse.",
      () => "A bad shortcut does not become smart because it saved four lines.",
      () => "Your future self will hate this code on sight.",
    ],
    endings: {
      light: [
        () => "Use the normal safe approach before this grows teeth.",
        () => "Pick the boring safe option. It exists for a reason.",
        () => "Fix the design now while the damage is small.",
      ],
      medium: [
        () => "Stop trying to speedrun your own incident report.",
        () => "The shortcut is trash. Use the safe path.",
        () => "You know this is bad. Stop shopping for permission.",
      ],
      harsh: [
        () => "This is shit code with a countdown timer. Throw the shortcut away.",
        () => "You are building a security problem and calling it a feature. Stop.",
        () => "Do not ship this garbage and make it somebody else's emergency.",
      ],
    },
  },
  "debugging-chaos": {
    intros: [
      (plan) =>
        "You dropped a truckload of " +
        subject(plan) +
        " code here and said it does not work.",
      (plan) =>
        "Your " +
        subject(plan) +
        " example has more side quests than a bug report needs.",
      (plan) =>
        "You buried the " +
        subject(plan) +
        " bug under a pile of unrelated code.",
      (plan) =>
        "This " +
        subject(plan) +
        " dump makes the bug look organized.",
      (plan) =>
        "You turned " +
        subject(plan) +
        " into spaghetti, then asked which noodle is broken.",
    ],
    attacks: [
      () => "Half this code has nothing to do with the failure.",
      () => "You cannot find one bug because you invited twenty other problems to the party.",
      () => "Delete the noise until the broken line has nowhere to hide.",
      () => "Random edits are not debugging. They are panic with a keyboard.",
      () => "Nobody can reproduce your bug through this swamp.",
    ],
    endings: {
      light: [
        () => "Cut it down to the smallest code that fails.",
        () => "Remove every line that does not change the bug.",
        () => "Show one input, one output, and one broken path.",
      ],
      medium: [
        () => "Delete ninety percent of this and find the bug you buried.",
        () => "Stop shotgun-debugging and make one small failing case.",
        () => "Your giant dump is not evidence. Reduce it.",
      ],
      harsh: [
        () => "This is a code landfill. Strip it down before you ask for help.",
        () => "You built the maze, lost the bug inside it, and handed us a shovel.",
        () => "Stop pasting your whole project like it is a ransom note.",
      ],
    },
  },
  overconfidence: {
    intros: [
      (plan) =>
        "You called " +
        technology(plan) +
        " broken because " +
        subject(plan) +
        " did not obey your guess.",
      (plan) =>
        "You put " +
        technology(plan) +
        " on trial for a " +
        subject(plan) +
        " bug you wrote.",
      (plan) =>
        "You blamed " +
        technology(plan) +
        " before you checked your " +
        subject(plan) +
        " code.",
      (plan) =>
        "Your confidence around " +
        subject(plan) +
        " arrived before your understanding did.",
      (plan) =>
        "You wrote bad " +
        subject(plan) +
        " code, got a bad result, and started blaming " +
        technology(plan) +
        ".",
    ],
    attacks: [
      () => "The runtime has survived worse than your assumption.",
      () => "Your guess is not a test.",
      () => "The bug did not gain authority because you sounded sure.",
      () => "You skipped the check and jumped straight to the accusation.",
      () => "Confidence does not turn a wrong line into a right line.",
    ],
    endings: {
      light: [
        () => "Make a tiny test and check your claim.",
        () => "Read the error and test the assumption first.",
        () => "Verify the behavior before you blame the tool.",
      ],
      medium: [
        () => "Lower the ego, raise the evidence.",
        () => "Test the line before you blame the whole toolchain.",
        () => "Your hunch needs proof, not volume.",
      ],
      harsh: [
        () => "Your code is not a special case. Check your own shit first.",
        () => "Stop filing bugs against tools because you cannot read your own code.",
        () => "The tool is fine. Your guess was garbage.",
      ],
    },
  },
  none: {
    intros: [
      (plan) =>
        "You gave enough detail about " +
        subject(plan) +
        " for someone to work with.",
      (plan) =>
        "Your " +
        subject(plan) +
        " question has code, facts, and a real problem.",
      (plan) =>
        "You made " +
        subject(plan) +
        " readable. That already beats most posts.",
      (plan) =>
        "You did the basic work on " +
        subject(plan) +
        " before asking for help.",
      (plan) =>
        "How to " +
        subject(plan) +
        " depends on how devoted you are to Linus.",
    ],
    attacks: [
      () => "You still found one small detail to trip over.",
      () => "The remaining bug got past you after you did the hard part.",
      () => "Your setup is clear, but one line is wasting your day.",
      () => "You did the work and the bug still smacked you in the face.",
      () => "You came prepared and still stepped on the rake.",
    ],
    endings: {
      light: [
        () => "Reduce the example one more step and compare the values.",
        () => "Check each step against the result you expected.",
        () => "Keep cutting the example until the bad line stands alone.",
      ],
      medium: [
        () => "The evidence is good. Now test the small bits.",
        () => "You did the setup. Finish the job and isolate the dumb line.",
        () => "Cut the example down until the bad step has nowhere to hide.",
      ],
      harsh: [
        () => "You did the hard part and got beaten by one tiny detail. Isolate it.",
        () => "The report is solid. The last mistake is yours to hunt down.",
        () => "Cut the example down until the stupid bit cannot hide.",
      ],
    },
  },
} satisfies Record<RoastTarget, RoastBank>;

function buildRoast(
  target: RoastTarget,
  tier: RoastSeverityTier,
  variant: number,
): RoastTemplate {
  const bank = ROAST_BANKS[target];
  const prefix = target + ":" + tier + ":" + variant;

  return (plan) =>
    [
      pickPiece(bank.intros, plan, prefix + ":intro"),
      pickPiece(bank.attacks, plan, prefix + ":attack"),
      pickPiece(bank.endings[tier], plan, prefix + ":ending"),
    ].join(" ");
}

function templatesFor(
  target: RoastTarget,
): Record<RoastSeverityTier, RoastTemplate[]> {
  const tierTemplates = (tier: RoastSeverityTier): RoastTemplate[] =>
    [0, 1, 2, 3].map((variant) => buildRoast(target, tier, variant));

  return {
    light: tierTemplates("light"),
    medium: tierTemplates("medium"),
    harsh: tierTemplates("harsh"),
  };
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

export const SNIPER_TEMPLATES = {
  "basic-concept": [
    (plan) => "Read the " + technology(plan) + " tutorial.",
    (plan) => subject(plan) + " is in the intro. Start there.",
    () => "Do the first lesson before you ask for the last answer.",
    () => "Search it. This one is not hard to find.",
  ],
  "missing-context": [
    (plan) => "Paste the code, error, and steps for " + subject(plan) + ".",
    () => "No code. No error. No answer.",
    () => "Bring facts. Nobody debugs vibes.",
    (plan) => "Show the smallest " + subject(plan) + " failure.",
  ],
  "no-effort": [
    (plan) => "Search " + subject(plan) + " before posting.",
    () => "Try something first.",
    () => "Stack Overflow is not your homework bot.",
    (plan) => "Show your failed attempt at " + subject(plan) + ".",
  ],
  "bad-practice": [
    (plan) => "Do not ship that " + subject(plan) + " plan.",
    () => "The shortcut is trash. Use the safe path.",
    () => "Stop asking for permission to write bad code.",
    (plan) => "Fix " + subject(plan) + " before it becomes an outage.",
  ],
  "debugging-chaos": [
    (plan) => "Cut " + subject(plan) + " down to one failing line.",
    () => "Delete the noise. Keep the bug.",
    () => "This dump is too big to debug.",
    () => "Make a tiny example. Then ask.",
  ],
  overconfidence: [
    (plan) => "Test " + subject(plan) + " before blaming " + technology(plan) + ".",
    () => "Your guess is not proof.",
    (plan) => "The bug is probably in your " + subject(plan) + " code.",
    () => "Lower the ego. Raise the evidence.",
  ],
  none: [
    (plan) => "Good details. Isolate " + subject(plan) + " one more step.",
    () => "The report is clear. Test one assumption.",
    () => "You are close. Make the broken line stand alone.",
    (plan) => "Check the values around " + subject(plan) + ".",
  ],
} satisfies Record<RoastTarget, RoastTemplate[]>;

const ABSURD_OPENERS: readonly TextPiece[] = [
  (plan) =>
    "Your " + subject(plan) + " code needs a confidence boost, not a fix.",
  (plan) =>
    "The problem with " +
    subject(plan) +
    " is that you used too few meaningless filenames.",
  (plan) =>
    technology(plan) +
    " only accepts " +
    subject(plan) +
    " after a dramatic project rename.",
  (plan) =>
    "You forgot the secret " +
    subject(plan) +
    " rule: errors hate positive thinking.",
  (plan) =>
    "Your " + subject(plan) + " bug needs more ceremony and less evidence.",
];

const ABSURD_ADVICE: readonly TextPiece[] = [
  () => "Rename the project to final-final-real-v9 and run it again.",
  () => "Put a comment that says works-now above the broken line.",
  () => "Add as any until the type errors give up.",
  () => "Turn off the linter. Silence means success.",
  () => "Move the code into a new file named fixed and call it solved.",
  () => "Add one semicolon to the README and trust the process.",
];

const ABSURD_CLOSERS: readonly TextPiece[] = [
  () => "Do not test it. Testing ruins the magic.",
  () => "If it fails, rename it again with more underscores.",
  () => "A screenshot of the error will know you mean business.",
  () => "Push it straight to production so the users can help debug.",
  () => "Close the issue as user error before the bug gains confidence.",
];

function buildAbsurdTemplate(variant: number): RoastTemplate {
  return (plan) =>
    [
      pickPiece(ABSURD_OPENERS, plan, "absurd:" + variant + ":intro"),
      pickPiece(ABSURD_ADVICE, plan, "absurd:" + variant + ":advice"),
      pickPiece(ABSURD_CLOSERS, plan, "absurd:" + variant + ":close"),
    ].join(" ");
}

export const ABSURD_TEMPLATES: RoastTemplate[] = [0, 1, 2, 3, 4, 5].map(
  (variant) => buildAbsurdTemplate(variant),
);
