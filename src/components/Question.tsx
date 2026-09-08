import { useState } from "react";
import PostBody from "./PostBody";
import { getVoteState, setVoteState } from "../repository/postRepository";
import { getNextVoteState } from "../engine/voteLogic";
import type { VoteState } from "../engine/types";

interface QuestionProps {
    postId: string;
    tags: string[];
    body: string;
    initialVote?: number;
}

function Question({ postId, tags, body, initialVote = 0 }: QuestionProps) {
    const [userVote, setUserVote] = useState<VoteState>(() =>
        getVoteState(postId, "question")
    );
    
    const handleVoteClick = (direction: 1 | -1) => {
        const nextVote = getNextVoteState(userVote, direction);
        setUserVote(nextVote);
        setVoteState(postId, "question", nextVote);
    }
    
    const handleUpvote = () => {
        handleVoteClick(1);
    }

    const handleDownvote = () => {
        handleVoteClick(-1);
    }
    
    const displayScore = initialVote + userVote;

    return (
        <div className="content p-4 pt-0 sm:px-8 sm:pb-6 max-w-5xl">
            <div className="">
                <div className="grid grid-cols-[40px_minmax(0,1fr)] font-sans font-normal grid-rows-2 gap-0">
                    <div className="row-start-1 row-end-3 col-start-1 col-end-2 flex flex-col items-center gap-1 w-10">
                        <button type="button" aria-label="Upvote question" aria-pressed={userVote === 1} className={`size-10 shrink-0 inline-flex items-center justify-center rounded-full border border-gray-300 m-0.5 hover:cursor-pointer transition-colors ${
                            userVote === 1
                                ? "bg-orange-200 border-orange-600 text-orange-600"
                                : "text-gray-800 hover:bg-orange-100"
                        }`} onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="m-0.5 py-1 text-lg font-bold text-ink-secondary">{displayScore}</span>
                        <button type="button" aria-label="Downvote question" aria-pressed={userVote === -1} className={`size-10 shrink-0 inline-flex items-center justify-center rounded-full border border-gray-300 m-0.5 hover:cursor-pointer transition-colors ${
                            userVote === -1
                                ? "bg-orange-200 border-orange-600 text-orange-600"
                                : "text-gray-800 hover:bg-orange-100"
                        }`} onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 pl-4 row-end-3 col-start-2 min-w-0 col-end-3">
                        <PostBody>{body}</PostBody>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {tags.map((tag) => (
                                <span key={tag} className="rounded bg-surface-soft px-2.5 py-0.5 font-sans text-xs font-bold text-ink-secondary hover:bg-border hover:cursor-pointer">{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Question
