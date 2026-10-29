import { useState } from "react";
import PostBody from "./PostBody";
import { getVoteState, setVoteState } from "../repository/postRepository";
import { getNextVoteState } from "../engine/voteLogic";
import type { VoteState } from "../engine/types";

interface AnswersProps {
    postId: string;
    answerId: string;
    body: string;
    initialVote?: number;
}

function Answers({ postId, answerId, body, initialVote = 0 }: AnswersProps) {
    const [userVote, setUserVote] = useState<VoteState>(() =>
        getVoteState(postId, "answer", answerId)
    );

    const handleVoteClick = (direction: 1 | -1) => {
        const nextVote = getNextVoteState(userVote, direction);
        setUserVote(nextVote);
        setVoteState(postId, "answer", nextVote, answerId);
    }
    
    const handleUpvote = () => {
        handleVoteClick(1);
    }

    const handleDownvote = () => {
        handleVoteClick(-1);
    }
    
    const displayScore = initialVote + userVote;

    return (
        <article id={`answer-${answerId}`} className="grid grid-cols-[44px_minmax(0,1fr)] items-start gap-4 border-b border-border py-6">
            <div className="flex flex-col items-center gap-1 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-primary">
                <button type="button" aria-label="Upvote answer" aria-pressed={userVote === 1} className={`size-11 shrink-0 inline-flex items-center justify-center rounded-full border border-border hover:cursor-pointer transition-colors ${
                    userVote === 1
                        ? "bg-orange-200 border-orange-700 text-orange-700"
                        : "text-gray-800 hover:bg-orange-100"
                }`} onClick={handleUpvote}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                    </svg>
                </button>
                <span className="py-1 text-lg font-semibold tabular-nums text-ink-secondary">{displayScore}</span>
                <button type="button" aria-label="Downvote answer" aria-pressed={userVote === -1} className={`size-11 shrink-0 inline-flex items-center justify-center rounded-full border border-border hover:cursor-pointer transition-colors ${
                    userVote === -1
                        ? "bg-orange-200 border-orange-700 text-orange-700"
                        : "text-gray-800 hover:bg-orange-100"
                }`} onClick={handleDownvote}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                </button>
            </div>
            <div className="min-w-0 pt-1.5">
                <PostBody>{body}</PostBody>
            </div>
        </article>
    )
}

export default Answers;
