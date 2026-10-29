import { clamp } from "../engine/utils"
import type { RoastPlan, RoastSeverityTier, RoastContext } from "./types"

export function planRoast(context: RoastContext): RoastPlan {

    const severity = context.roastTarget === "none"
      ? Math.min(clamp(context.severity, 1, 10), 3)
      : clamp(context.severity, 1, 10);

    const tier: RoastSeverityTier = severity <= 3 ? "light" : severity <= 7 ? "medium" : "harsh"
    const subject = context.topic ?? context.technology ?? context.questionTitle
    const base = {
    target: context.roastTarget,
    severity,
    tier,
    evidence: {
      hasCode: context.hasCode,
      hasError: context.hasError,
      hasAttemptedFix: context.hasAttemptedFix,
    },
    references: {
      questionTitle: context.questionTitle,
      questionBody: context.questionBody,
      questionType: context.questionType,
      tags: context.tags ? [...context.tags] : undefined,
      technology: context.technology,
      topic: context.topic,
      error: context.error,
    },
  };

    switch(context.roastTarget){
        case "basic-concept":
            return {
                ...base,
                observation: `The user asked a fundamental question about ${subject}, but their understanding seems to be lacking.`,
                attackAngle: `Attack the user's basic understanding of ${subject} and highlight their misconceptions.`,
                jokeDirection: `Make jokes about the user's lack of knowledge in ${subject}, the lack of effort to read documentation and their struggle to grasp basic concepts.`,
                fakeAdvice: `Suggest the user to stop coding and go work at a fast food restaurant`
            }
        
        case "missing-context":
            const missing = [!context.hasCode && "a code snippet", !context.hasError && "an error message", !context.hasAttemptedFix && "an attempted fix"].filter((detail): detail is string => Boolean(detail));

            return {
                ...base,
                observation: `The user asked a question about ${subject}, but they failed to provide ${missing.join(", ")}.`,
                attackAngle: `Attack the user's lack of context and highlight their failure to provide necessary information for effective assistance.`,
                jokeDirection: `Make jokes about the user's inability to provide context, their laziness, and their expectation for others to do the work for them.`,
                fakeAdvice: missing.length > 0 ? `At least provide ${missing.join(", ")} before asking for help.` : `Suggest the user to read the documentation and provide all necessary context before asking questions.`
            }

        case "no-effort":
            return {
                ...base,
                observation: `The user asked a question about ${subject}, but they failed to show any effort in trying to solve the problem themselves.`,
                attackAngle: `Attack the user's lack of effort and highlight their reliance on others to solve their problems.`,
                jokeDirection: `Make jokes about the user's laziness, their inability to think critically, and their expectation for others to do the work for them.`,
                fakeAdvice: `Have you tried staring intensely at your screen until the answer magically manifests in your code editor?`
            }
            
        case "bad-practice":
            return {
                ...base,
                observation: `The user approached a problem in ${subject} with a questionable approach, indicating a lack of understanding of best practices.`,
                attackAngle: `Attack the user's approach to ${subject} and highlight their lack of understanding of best practices.`,
                jokeDirection: `Make jokes about the user's poor coding practices, their inability to follow established guidelines, and their tendency to reinvent the wheel.`,
                fakeAdvice: `Give more bad advice to the user, such as suggesting they use outdated libraries or ignore best practices.`
            }

        case "debugging-chaos":
            return {
                ...base,
                observation: `The user created a catastrophic debugging nightmare in ${subject} through pure, unadulterated code violence.`,
                attackAngle: `Mock their complete lack of systematic troubleshooting, messy logic, and ability to turn a simple syntax error into an existential software failure.`,
                jokeDirection: `Make jokes about them spamming print statements, guessing code randomly like a roulette wheel, and praying to compiler gods they don't understand.`,
                fakeAdvice: `Just throw a giant try-catch block around your entire codebase, leave the catch block empty, and pretend the bug doesn't exist.`
            };

        case "overconfidence":
            return {
                ...base,
                observation: `The user entered ${subject} with absolute arrogance, and a broken solution.`,
                attackAngle: `Destroy their unearned ego by contrasting their massive confidence with the objectively laughable state of their work.`,
                jokeDirection: `Make jokes about them writing bug-ridden garbage while acting like a senior architect, and how their code quality is inverse to their self-esteem.`,
                fakeAdvice: `It is ready for production, just ship it and hope for the best.`
            };

        case "none":
            return {
                ...base,
                observation: `The user supplied enough context, and their question is clear.`,
                attackAngle: `Attack the user for having the ability code, but still asking for help.`,
                jokeDirection: "Make jokes about the user's need for validation in a public forum",

            }
    }
}
