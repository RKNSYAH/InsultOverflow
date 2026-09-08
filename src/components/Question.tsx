import { useState } from "react";
import PostBody from "./PostBody";

interface QuestionProps {
    tags: string[];
    body: string;
    initialVote?: number;
}

function Question({ tags, body, initialVote = 0 }: QuestionProps) {
    const [vote, setVote] = useState(initialVote);
    
    const handleVote = (value: number) => {
        setVote((prevVote) => prevVote + value);
    }
    
    const handleUpvote = () => {
        handleVote(1);
    }

    const handleDownvote = () => {
        handleVote(-1);
    }

    return (
        <div className="content p-4 pt-0 sm:px-8 sm:pb-6 max-w-5xl">
            <div className="">
                <div className="grid grid-cols-[1fr_15fr] font-sans font-normal grid-rows-2 gap-0">
                    <div className="row-start-1 row-end-3 col-start-1 col-end-2 flex flex-col items-center gap-1 w-10">
                        <button type="button" aria-label="Upvote question" className="size-10 shrink-0 inline-flex items-center justify-center rounded-full border hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border-gray-300 m-0.5 text-gray-800" onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="m-0.5 py-1 text-lg font-bold text-ink-secondary">{vote}</span>
                        <button type="button" aria-label="Downvote question" className="size-10 shrink-0 inline-flex items-center justify-center rounded-full border hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border-gray-300 m-0.5 text-gray-800" onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 row-end-3 col-start-2 col-end-3">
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
