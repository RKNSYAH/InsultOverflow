import { Link, useParams } from "react-router";
import Content from "../components/Content";
import { getPost } from "../repository/postRepository";

export default function QuestionDetailPage() {
  const { id } = useParams();
  const post = id ? getPost(id) : null;

  if (!post) {
    return (
      <section className="px-5 py-10 sm:px-8" aria-labelledby="missing-question-title">
        <h1 id="missing-question-title" className="mb-3 font-header text-3xl text-ink">Question not found</h1>
        <p className="mb-5 text-sm text-ink-secondary">This local question may have been removed with your browser data.</p>
        <Link className="text-sm text-primary hover:text-primary-hover hover:underline" to="/history">View post history</Link>
      </section>
    );
  }

  return <Content post={post} />;
}
