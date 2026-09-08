import { Link, useParams } from "react-router";

const helpContent: Record<string, { title: string; body: string }> = {
  "how-to-ask": {
    title: "How to ask a tolerable question",
    body: "State one specific goal, include the exact result you received, and provide the smallest example that reproduces it.",
  },
  formatting: {
    title: "Formatting help",
    body: "Use fenced code blocks for multiline code, backticks for inline identifiers, and short paragraphs for everything else.",
  },
  duplicates: {
    title: "Why your question was probably marked duplicate",
    body: "A duplicate points to an existing answer. Read it carefully and explain the precise difference only if it does not solve your case.",
  },
};

export default function HelpPage() {
  const { slug = "" } = useParams();
  const content = helpContent[slug];

  return (
    <article className="max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="mb-4 font-header text-3xl text-ink">{content?.title ?? "Help topic not found"}</h1>
      <p className="mb-6 leading-7 text-ink-secondary">{content?.body ?? "Even our help system cannot diagnose a page that does not exist."}</p>
      <Link className="text-sm text-primary hover:text-primary-hover hover:underline" to="/questions/ask">Back to Ask question</Link>
    </article>
  );
}
