import { useState } from "react";
import PostBody from "./PostBody";

interface AnswersProps {
    body: string;
    initialVote?: number;
}

function Answers({ body, initialVote = 0 }: AnswersProps) {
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
        <div className="content p-6 sm:px-8 sm:py-6 max-w-5xl">
            <div className="flex items-center gap-1 mb-5 mr-4 pb-2">
                <h2 className="font-header text-xl font-normal text-ink-secondary">1 Answer</h2>
            </div>
            <div>
                <div className="grid grid-cols-[1fr_15fr] grid-rows-2 gap-0">
                    <div className="row-start-1 row-end-3 col-start-1 col-end-2 flex flex-col items-center gap-1 w-10">
                        <button type="button" aria-label="Upvote answer" className="size-10 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border border-gray-300 m-0.5 text-gray-800" onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="m-0.5 py-1 text-lg font-bold text-ink-secondary">{vote}</span>
                        <button type="button" aria-label="Downvote answer" className="size-10 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border border-gray-300 m-0.5 text-gray-800" onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 row-end-3 col-start-2 col-end-3">
                            <PostBody>{body}</PostBody>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Answers;
