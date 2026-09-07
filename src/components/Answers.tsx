import { useState } from "react";
import PostBody from "./PostBody";

interface ContentProps {
    tags: string[];
    body: string[];
}

function Answers() {
    const [vote, setVote] = useState(0);

    const content: ContentProps = { 
            tags: ["echarts", "tooltip", "customization"], 
            body: [`You can define the tooltip style in the chart options. Use \`backgroundColor\` for the panel and \`textStyle\` for its text.

\`\`\`js
tooltip: {
  trigger: "item",
  backgroundColor: "#232629",
  textStyle: {
    color: "#ffffff",
    fontSize: 14
  }
}
\`\`\``, `You can also use a formatter function to customize the content of the tooltip. For example, you can return HTML with inline styles:

\`\`\`js
tooltip: {
  trigger: "item",
  formatter: function(params) {
    return '<div style="background-color: #232629; color: #ffffff; padding: 10px;">' + params.name + ': ' + params.value + '</div>';
  }
}
\`\`\``]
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
        <div className="content p-6 sm:px-8 sm:py-6 max-w-5xl">
            <div className="flex items-center gap-1 mb-5 mr-4 pb-2">
                <h2 className="text-xl font-normal font-heading text-gray-800"> {content.body.length} Answer</h2>
            </div>
            {content.body.map((paragraph, index) => (
            <div className="">
                <div className="grid grid-cols-[1fr_15fr] grid-rows-2 gap-0">
                    <div className="row-start-1 row-end-3 col-start-1 col-end-2 flex flex-col items-center gap-1 w-10">
                        <button className="size-10 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border border-gray-300 m-0.5 text-gray-800" onClick={handleUpvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                        <span className="text-lg py-1 m-0.5 text-gray-800 font-bold">{vote}</span>
                        <button className="size-10 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-orange-100 hover:cursor-pointer active:bg-blue-500 active:text-white border border-gray-300 m-0.5 text-gray-800" onClick={handleDownvote}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>

                    </div>
                    <div className="row-start-1 row-end-3 col-start-2 col-end-3">
                            <PostBody key={index}>{paragraph}</PostBody>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {content.tags.map((tag) => (
                                <span key={tag} className="bg-gray-200 text-gray-800 text-xs font-bold font-sans px-2.5 py-0.5 rounded hover:bg-gray-300 hover:cursor-pointer">{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            ))}
        </div>
    )
}

export default Answers;
