# Insult Overflow

Insult Overflow is a Stack Overflow parody where a small procedural response engine judges a programming question, finds the weak spots, and writes an answer with questionable bedside manner.

## Product

The app runs entirely in the browser:

- A user submits a title and question.
- TypeScript analyzes the wording, code, language, error messages, effort, and urgency.
- A rule-based language generator builds a response from those signals.
- The question and response receive random local vote counts.
- Refreshing the page clears everything.

The app has no backend, database, account system, API keys, or persistence. It does not call an AI service. The joke lives in the analysis rules and the generated response.

## Response Engine

The response engine will remain a framework-agnostic TypeScript module. It will analyze questions with deterministic rules, including:

- Regular expressions for programming languages and error messages
- Fenced-code and inline-code detection
- Technical-term and filler-word dictionaries
- Word count and question length
- Urgency and politeness phrases
- Excessive capitals and punctuation
- Missing error messages and vague descriptions

The analyzer produces signals such as topic, language, error, specificity, effort, and detected mistakes. The generator uses those signals to assemble a response with a diagnosis, roast, and useful correction. It is a small procedural language system, not a random template picker.

## Current State

The repository currently contains the Stack Overflow-style frontend prototype. It includes a hardcoded ECharts question, sample answers, local voting controls, Markdown rendering, syntax-highlighted code, and responsive sidebars.

The question form and procedural response engine are the next implementation step.

## Stack

| Tool | Purpose |
| --- | --- |
| React 19 | UI |
| Vite 8 | Development server and production build |
| TypeScript | Application and response-engine code |
| Tailwind CSS 4 | Styling |
| react-markdown, remark-gfm | Post rendering |
| rehype-highlight, highlight.js | Code highlighting |
| oxlint | Linting |

## Run Locally

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build the production bundle |
| `npm run preview` | Serve the production bundle locally |
| `npm run lint` | Run oxlint |

## Project Structure

```text
src/
  App.tsx                 Application shell
  main.tsx                React entry point
  index.css               Global styles and code highlighting
  components/
    Header.tsx            Top navigation
    LeftSidebar.tsx       Primary navigation
    Content.tsx           Question page layout
    QuestionHeader.tsx    Question metadata
    Question.tsx          Question content and votes
    Answers.tsx           Answer content and votes
    PostBody.tsx          Markdown rendering
    RightSidebar.tsx      Related-question sidebars
```

The response engine will live in `src/engine/` and will not depend on React.

## Roadmap

- Add the question form and generated thread flow
- Add deterministic question analysis
- Add procedural response generation
- Replace hardcoded posts with submitted content
- Add roast scoring and more analysis rules

## Contributing

Open an issue or pull request. Keep changes focused, readable, and mean only where the product calls for it.
