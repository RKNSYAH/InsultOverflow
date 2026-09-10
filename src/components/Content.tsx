import Answers from "./Answers";
import Question from "./Question";
import QuestionHeader from "./QuestionHeader";
import RightSidebar from "./RightSidebar";
import type { PostRecord } from "../engine/types";

function Content({ post }: { post: PostRecord }) {
    const answer = post.answers[0];

    return (
        <div className="">
            <QuestionHeader title={post.title} createdAt={post.createdAt} />
            <div className="flow-root">
                <RightSidebar />
                <div className="min-w-0">
                    <Question postId={post.id} body={post.body} tags={post.tags} initialVote={post.questionScore} />
                    <Answers postId={post.id} answerId={answer?.id ?? "default-answer"} body={answer?.body ?? post.response ?? "No response has been generated yet."} initialVote={answer?.score ?? 0} />
                </div>
            </div>
        </div>
    )
}

export default Content
