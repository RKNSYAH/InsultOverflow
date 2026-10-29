import type { RoastPlan } from "./types";

export interface RoastScenario {
  id: string;
  matches: (text: string) => boolean;
  replies: readonly string[];
  snipers: readonly string[];
  wrong: readonly string[];
  duplicate: string;
  objection: string;
  rant: readonly [string, string, string, string];
  story: readonly [string, string, string];
}

// Each scenario keeps its technical premise and comic escalation together.
// Facts: https://developer.mozilla.org/en-US/docs/Web/API/DOMParser
// https://www.rfc-editor.org/rfc/rfc6750#section-1.2
// https://react.dev/learn/state-as-a-snapshot
export const ROAST_SCENARIOS: readonly RoastScenario[] = [
  {
    id: "html-regex",
    matches: (text) => /\b(?:regex|regexp|regular expressions?)\b/i.test(text) && /\b(?:html|xhtml|tags?)\b/i.test(text),
    replies: [
      "Use an HTML parser for general HTML. If you're only matching a restricted snippet, tell us what you control about the input. Have you tried a quoted > in an attribute? You picked the test cases, and you still haven't tried to break the thing.",
      "If you need to preserve the trailing slash as written, use a tokenizer that keeps the source. If you need the elements, use an HTML parser.\n\nDecide which one you need before posting another version with an extra question mark.",
    ],
    snipers: [
      "Use an HTML parser. You can complain about the dependency after it works.",
      "Try a quoted > in an attribute. Report back before adding another question mark to the regex.",
      "Your regex passes your own examples. Try one you didn't write to make it pass.",
    ],
    wrong: [
      "Remove the angle brackets before running the regex. You now have text, which regex can handle.\n\nEDIT: OP says they need the tags. Put the brackets back afterward. Please stop adding requirements.",
      "Add another capture group for each nested tag. If the page gets deeper, buy a wider monitor.\n\nI've tested this on an empty file and it works.",
    ],
    duplicate: "How do I remove HTML tags from a string?",
    objection: "You want to keep the tags? The other question removes them, but I've already closed this tab.",
    rant: [
      "Use a parser for general HTML. If this is a restricted format you control, write down those limits before choosing the regex.",
      "You patch it for a quoted >, then patch it for comments. You are writing a parser now. You have decided it must fit on one line, for reasons you refuse to discuss.",
      "By Friday you can't tell which backslashes you added. Your coworker has printed the expression and is holding it up to a window. You let him. You've run out of better ideas.",
      "He says he can see the closing tag from the car park. There is no car park. There is only another capture group. USE THE FUCKING PARSER.",
    ],
    story: [
      "Suppose you hire someone to inventory a warehouse by looking through the letterbox. He spots three boxes. You test him against those three boxes and call him a warehouse expert.",
      "Then someone stacks a box behind another box. You drill a second letterbox. By Thursday you have destroyed the door, and the man with the inventory sheet is still standing outside.",
      "An HTML parser gives you the document structure to work with. Your regex is the man at the letterbox. Please let him go home.",
    ],
  },
  {
    id: "merge-sort",
    matches: (text) => /\bmerge[ -]?sort\b/i.test(text),
    replies: [
      "Split the list, sort each half, then merge by taking the smaller item at the front of either half. Stop splitting at zero or one item. When one half runs out, copy what's left of the other.\n\nCheck that you still have all the numbers afterward. It's easy to look sorted when you throw away the awkward ones.",
      "Test the merge step on two already sorted lists, then add the recursive splitting. And yes, I read the part where you want to implement merge sort. Calling the built-in sort defeats the point. Expect someone to post that anyway and ask you to accept it.",
    ],
    snipers: [
      "Use the built-in sort.\n\nYes, I saw the part about learning merge sort. I have chosen to ignore it.",
      "Merge the sorted halves and copy the leftovers. Count the numbers afterward, for fuck's sake.",
      "Closed as duplicate of a quicksort question. They both end in sort. Good enough for me.",
    ],
    wrong: [
      "Use bubble sort and rename the function mergeSort. Your professor cannot see the algorithm if you don't leave comments.",
      "Print the input in the order you wanted. The test only sees the output.\n\nEDIT: I am aware there is more than one possible input. Please open a separate question for each.",
    ],
    duplicate: "How do I implement quicksort?",
    objection: "Yes, you asked for merge sort. They both sort arrays. I don't see why you need a separate question for the other half of the textbook.",
    rant: [
      "Write the merge step first. Two sorted lists go in; one sorted list comes out. Keep the leftover items.",
      "Get the merge step working before you add recursion. You can check a short list with a pencil. Please do that before adding your custom linked list.",
      "You've added threads instead. One is waiting for a number you dropped during the merge. You're checking the thread scheduler. The number is still missing.",
      "The meeting about the missing number has more people in it than the original array had elements. Give me the fucking pencil.",
    ],
    story: [
      "I gave two interns half a stack of invoices each and told them to put their halves in order. They split the work again until somebody had a stack small enough to handle.",
      "We combined the sorted stacks by taking the smaller invoice from the top. When one stack ran out, we took the rest of the other. Then management asked why we couldn't call the stationery supplier and buy pre-sorted invoices.",
      "That's the split-and-merge idea. The stationery supplier is the person about to answer your implementation question with 'use a library'.",
    ],
  },
  {
    id: "oauth",
    matches: (text) => /\boauth(?:[ -]?2(?:\.0)?)?\b/i.test(text) && /\b(?:tokens?|replay|authoriz\w*|permissions?)\b/i.test(text),
    replies: [
      "Whoever holds a plain bearer access token can use it. OAuth does not make a copied bearer token harmless. HTTPS protects it in transit; expiry limits how long it works.\n\nKeep the authorization code and access token separate when you describe this. Otherwise we'll spend the thread arguing about which token you meant, and someone will call that an answer.",
      "Permission to access an account doesn't stop someone from reusing a stolen bearer token. The token alone doesn't prove who's presenting it. You seem to be relying on the word 'security' in the name, which is a worrying place to stop reading.",
    ],
    snipers: [
      "Bearer means whoever has the token. The thief does not need to appreciate your OAuth diagram.",
      "OAuth permission and bearer-token replay are different questions. Someone is about to answer both with a story about lunch.",
      "Name the token you mean. We can waste the whole thread answering the wrong question if you prefer.",
    ],
    wrong: [
      "Name the token DO_NOT_STEAL. If someone uses it anyway, they're breaking the rules.\n\nI've put this in the README, so I consider the security work done.",
      "Encode the bearer token twice. A thief will decode it once, find more nonsense, and leave.\n\nEDIT: Please stop decoding it twice. You're using it wrong.",
    ],
    duplicate: "How do I add a login button to my website?",
    objection: "Your question is about replaying a stolen token; the linked answer draws a blue login button. Both involve accounts. Duplicate.",
    rant: [
      "Keep the authorization code, access token, and refresh token separate when describing the flow. A stolen plain bearer access token can be reused while it remains valid.",
      "You call all three 'the token'. The next answer calls the password a token too. Someone posts a diagram with seven arrows and no labels.",
      "I have printed the diagram. I am following arrow six with my finger. It leads to a box labelled 'security'. Inside the box is another arrow.",
      "Someone has suggested blockchain. I am putting the diagram through the shredder one arrow at a time.",
    ],
    story: [
      "You ask a hotel desk to let a courier put a parcel in your room. The clerk gives the courier a card that opens that room, with an expiry time. You keep your own key. The courier gets limited access. Good so far.",
      "Now someone steals the courier's card. The door checks the card, not the courier's tragic backstory. If the card still works, the thief gets in. The manager points at the word SECURITY printed on it. You begin to suspect the manager wrote the documentation.",
      "The card explains permission, but it doesn't prevent replay after theft. Neither does a plain bearer token. The manager is still explaining how to book a room. You asked about the stolen card. He's drawn another room.",
    ],
  },
  {
    id: "react-state",
    matches: (text) => /\breact\b/i.test(text) && /\b(?:state|setstate|setcount|usestate|stale)\b/i.test(text),
    replies: [
      "A React state setter schedules another render. It doesn't change the state value inside the handler that's already running. If you log it there, you get that render's value.\n\nCheck where you read it before adding a timeout. You haven't explained the old value yet, and you're already adding another thing to debug.",
      "Where are you reading the state? React gives each render its own values, so show us the next render if that's wrong too. Another console log from the same handler tells us the same thing. We've seen that one.",
    ],
    snipers: [
      "Read the state from the next React render. Staring at the old value harder won't update it.",
      "Show where you read the React state. The setter is only half the question.",
      "Explain why that timeout fixes your React state. Include how you picked the delay. 'It worked once' doesn't count.",
    ],
    wrong: [
      "Use a five-second timeout after every React state update. If it still fails, use ten.\n\nOP says the page feels slow now. Please open a separate performance question.",
      "Reload the page after each React state change. You can't have stale state if you keep destroying the page.\n\nWorks on my loading screen.",
    ],
    duplicate: "How do I change the value of a JavaScript variable?",
    objection: "React state and variable assignment both involve values. I have read enough of the title to close this.",
    rant: [
      "A React state setter requests another render. The handler you're in still has its old state values.",
      "You add a timeout. The timeout works on your laptop. You add a longer timeout for your phone. You now have a list of devices and how long you think they take to become correct.",
      "The QA team has bought a stopwatch. You're asking them how long to wait before calling it a bug. They thought that was your job.",
      "Somebody opens two tabs. Put the stopwatch down and show me where you read the state.",
    ],
    story: [
      "You hand the waiter a new order and then complain that the receipt already in your pocket still says soup. He brings a new receipt. You keep reading the old one.",
      "To fix this you wait five seconds before reading the old receipt. Still soup. You write a review saying the restaurant cannot update receipts.",
      "React gives each render a snapshot of state. Check the next render. Please stop timing the soup.",
    ],
  },
];

export function findRoastScenario(plan: RoastPlan): RoastScenario | undefined {
  const { questionTitle, questionBody, topic, technology, tags } = plan.references;
  const heading = [questionTitle, topic, technology, ...(tags ?? [])].join(" ");
  // Prefer the question's subject over a different technology mentioned in passing.
  return ROAST_SCENARIOS.find((scenario) => scenario.matches(heading)) ??
    ROAST_SCENARIOS.find((scenario) => scenario.matches(heading + "\n" + (questionBody ?? "")));
}
