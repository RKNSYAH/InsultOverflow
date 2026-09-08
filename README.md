# Insult Overflow

Insult Overflow is a Stack Overflow parody for submitting programming questions and reviewing them in a browser-local history.

## Product

The app runs entirely in the browser:

- A user submits a title and question.
- Submitted questions receive stable local vote counts.
- Submitted threads and in-progress drafts are stored in the browser.

The app has no backend, database, account system, or API keys. Posts use local storage.

## Current State

The app includes the original ECharts demonstration thread plus a complete question flow at `/questions/ask`. Questions are validated, saved to browser history, and rendered as Markdown threads. Response generation and question analysis are intentionally absent so they can be reworked separately. The responsive ask page includes draft recovery, Markdown editing and preview, tag entry, and accessible guidance panels.

## Stack

| Tool | Purpose |
| --- | --- |
| React 19 | UI |
| Vite 8 | Development server and production build |
 | TypeScript | Application code |
| React Router | Client-side routes and navigation |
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
    AskQuestion.tsx       Question form and Markdown editor
  engine/                 Shared question types and scoring utility
  pages/                  History, help, and saved question routes
  repository/             Browser-local post persistence
```

## Roadmap

- Rework question analysis and response generation

## Contributing

Open an issue or pull request. Keep changes focused, readable, and mean only where the product calls for it.
