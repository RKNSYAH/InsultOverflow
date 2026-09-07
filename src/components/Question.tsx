import { useState } from "react";
import PostBody from "./PostBody";

interface ContentProps {
    tags: string[];
    body: string;
}

function Question() {
    const [vote, setVote] = useState(0);
    const content: ContentProps = {
        tags: ["echarts", "tooltip", "customization"], 
        body: `I'm trying to customize the tooltip settings in ECharts, but I'm not sure how to do it. Can someone provide an example of how to change the tooltip background color and font size?

**Here's what I have so far**:

\`\`\`js
const chartOptions = {
  tooltip: {
    trigger: "item",
    backgroundColor: "#fff",
    textStyle: {
      fontSize: 14
    }
  }
};
\`\`\`

I need the tooltip to use a darker background while keeping the text readable.`,
    };
    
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
                        <button className="size-10 shrink-0 inline-flex items-center justify-center rounded-full border hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border-gray-300 m-0.5 text-gray-800" onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="text-lg py-1 m-0.5 text-gray-800 font-bold">{vote}</span>
                        <button className="size-10 shrink-0 inline-flex items-center justify-center rounded-full border hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border-gray-300 m-0.5 text-gray-800" onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 row-end-3 col-start-2 col-end-3">
                        <PostBody>{content.body}</PostBody>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {content.tags.map((tag) => (
                                <span key={tag} className="bg-gray-200 text-gray-800 text-xs font-bold font-sans px-2.5 py-0.5 rounded hover:bg-gray-300 hover:cursor-pointer">{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Question
