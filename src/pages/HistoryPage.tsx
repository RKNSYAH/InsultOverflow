import { Link } from "react-router";
import { listPosts } from "../repository/postRepository";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function HistoryPage() {
  const posts = listPosts();

  return (
    <section className="px-5 py-8 sm:px-8" aria-labelledby="history-title">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 id="history-title" className="font-header text-3xl font-normal text-ink">Post history</h1>
          <p className="mt-1 text-sm text-ink-muted">Questions saved in this browser.</p>
        </div>
        <Link className="inline-flex min-h-10 items-center rounded-[3px] bg-primary px-3 text-[13px] font-medium text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-hover" to="/questions/ask">Ask question</Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-[3px] border border-border p-8 text-center">
          <h2 className="mb-2 text-lg font-medium text-ink">No evidence submitted yet</h2>
          <p className="mb-4 text-sm text-ink-muted">Ask a question and the resulting judgment will appear here.</p>
          <Link className="text-sm text-primary hover:text-primary-hover hover:underline" to="/questions/ask">Ask your first question</Link>
        </div>
      ) : (
        <ol className="divide-y divide-border-light border-border">
          {posts.map((post) => (
            <li key={post.id} className="py-5">
              <Link className="text-[17px] text-primary hover:text-primary-hover hover:underline" to={`/questions/${post.id}`}>{post.title}</Link>
              <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-ink-secondary">{post.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {post.tags.map((tag) => <span key={tag} className="rounded-[3px] bg-surface-soft px-1.5 py-1 text-xs text-ink-secondary">{tag}</span>)}
                <time className="ml-auto text-xs text-ink-subtle" dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
