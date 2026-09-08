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
        <div className="content p-6 sm:px-8 sm:py-6 max-w-5xl">
            <div className="flex items-center gap-1 mb-5 mr-4 pb-2">
                <h2 className="font-header text-xl font-normal text-ink-secondary">1 Answer</h2>
            </div>
            <div>
                <div className="grid grid-cols-[40px_minmax(0,1fr)] grid-rows-2 gap-0">
                    <div className="row-start-1 row-end-3 col-start-1 col-end-2 flex flex-col items-center gap-1 w-10">
                        <button type="button" aria-label="Upvote answer" aria-pressed={userVote === 1} className={`size-10 shrink-0 inline-flex items-center justify-center rounded-full border border-gray-300 m-0.5 hover:cursor-pointer transition-colors ${
                            userVote === 1
                                ? "bg-orange-200 border-orange-600 text-orange-600"
                                : "text-gray-800 hover:bg-orange-100"
                        }`} onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="m-0.5 py-1 text-lg font-bold text-ink-secondary">{displayScore}</span>
                        <button type="button" aria-label="Downvote answer" aria-pressed={userVote === -1} className={`size-10 shrink-0 inline-flex items-center justify-center rounded-full border border-gray-300 m-0.5 hover:cursor-pointer transition-colors ${
                            userVote === -1
                                ? "bg-orange-200 border-orange-600 text-orange-600"
                                : "text-gray-800 hover:bg-orange-100"
                        }`} onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 pl-4 py-1 row-end-3 col-start-2 col-end-3 min-w-0">
                        <PostBody>{body}</PostBody>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Answers;
