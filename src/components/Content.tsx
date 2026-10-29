import Answers from "./Answers";
import Question from "./Question";
import QuestionHeader from "./QuestionHeader";
import RightSidebar from "./RightSidebar";
import type { PostRecord } from "../engine/types";

function Content({ post }: { post: PostRecord }) {
    const answers = post.answers;

    return (
        <div className="min-w-0">
            <QuestionHeader title={post.title} createdAt={post.createdAt} />
            <div className="flow-root">
                <RightSidebar />
                <div className="flow-root min-w-0">
                    <Question postId={post.id} body={post.body} tags={post.tags} initialVote={post.questionScore} />
                    <section className="answer-content mx-4 pt-6 pb-8 sm:mx-8" aria-labelledby="answers-heading">
                        <h2 id="answers-heading" className="font-header text-xl font-normal text-ink-secondary">{answers.length} {answers.length === 1 ? "Answer" : "Answers"}</h2>
                        <div>
                            {answers.map((answer) => (
                                <Answers key={answer.id} postId={post.id} answerId={answer.id} body={answer.body} initialVote={answer.score} />
                            ))}
                        </div>
                        {answers.length === 0 && <p className="py-6 text-sm text-ink-muted">No answers yet.</p>}
                    </section>
                </div>
            </div>
        </div>
    )
}

export default Content
