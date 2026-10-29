import { Link, useSearchParams } from "react-router";
import { listPosts } from "../repository/postRepository";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export default function HistoryPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const posts = listPosts().filter((post) =>
    [post.title, post.body, ...post.tags].some((value) => value.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <section className="px-0 py-7 sm:px-7 sm:py-8" aria-labelledby="history-title">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <h1 id="history-title" className="font-header text-3xl font-normal text-ink">{query ? "Search results" : "Post history"}</h1>
          <p className="mt-2 text-sm wrap-anywhere text-ink-muted">{query ? `Questions matching “${query}”.` : "Questions saved in this browser."}</p>
        </div>
        <Link className="inline-flex min-h-11 shrink-0 items-center rounded-[5px] bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-hover" to="/questions/ask">Ask question</Link>
      </div>

      {posts.length === 0 ? (
        <div className="py-12 text-center">
          <h2 className="mb-2 text-lg font-medium text-ink">{query ? "No matching questions" : "No question asked"}</h2>
          {query ? (
            <p className="text-sm text-ink-muted">Try a different title, keyword, or tag. <Link className="text-primary hover:text-primary-hover hover:underline" to="/history">View all questions</Link></p>
          ) : (
            <Link className="text-sm text-primary hover:text-primary-hover hover:underline" to="/questions/ask">Ask your first question</Link>
          )}
        </div>
      ) : (
        <ol className="divide-y divide-border-light border-border">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:gap-5">
              <div className="flex shrink-0 gap-3 text-xs text-ink-muted sm:w-24 sm:flex-col sm:items-end sm:gap-2 sm:pt-1">
                <span className="text-ink">{post.questionScore + (post.userQuestionVote ?? 0)} votes</span>
                <span>{post.answers.length} answers</span>
              </div>
              <div className="min-w-0 flex-1">
                <Link className="text-xl leading-snug wrap-anywhere text-primary hover:text-primary-hover hover:underline" to={`/questions/${post.id}`}>{post.title}</Link>
                <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-ink-secondary">{post.body}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {post.tags.map((tag) => <span key={tag} className="max-w-full rounded-[3px] bg-surface-soft px-1.5 py-1 text-xs font-semibold wrap-anywhere text-ink-secondary">{tag}</span>)}
                  <time className="ml-auto text-xs text-ink-subtle" dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
