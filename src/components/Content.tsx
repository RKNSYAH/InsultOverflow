import Answers from "./Answers";
import Question from "./Question";
import QuestionHeader from "./QuestionHeader";
import RightSidebar from "./RightSidebar";
import type { PostRecord } from "../engine/types";

const demoPost: PostRecord = {
    id: "demo",
    type: "howto",
    title: "ECharts tooltip settings",
    tags: ["echarts", "tooltip", "customization"],
    body: `I'm trying to customize the tooltip settings in ECharts, but I'm not sure how to do it. Can someone provide an example of how to change the tooltip background color and font size?

**Here's what I have so far**:

\`\`\`js
const chartOptions = {
  tooltip: {
    trigger: "item",
    backgroundColor: "#fff",
    textStyle: { fontSize: 14 }
  }
};
\`\`\`

I need the tooltip to use a darker background while keeping the text readable.`,
    response: `You can define the tooltip style in the chart options. Use \`backgroundColor\` for the panel and \`textStyle\` for its text.

\`\`\`js
tooltip: {
  trigger: "item",
  backgroundColor: "#232629",
  textStyle: { color: "#ffffff", fontSize: 14 }
}
\`\`\``,
    createdAt: "2023-06-15T12:00:00Z",
    questionScore: 3,
    responseScore: 8,
};

function Content({ post = demoPost }: { post?: PostRecord }) {

    return (
        <div className="">
            <QuestionHeader title={post.title} createdAt={post.createdAt} />
            <div className="grid grid-cols-[minmax(0,1fr)_300px] [@media(max-width:1100px)]:grid-cols-[minmax(0,1fr)]">
                <div className="min-w-0">
                    <Question body={post.body} tags={post.tags} initialVote={post.questionScore} />
                    <Answers body={post.response ?? "No response has been generated yet."} initialVote={post.responseScore} />
                </div>
                <RightSidebar />
            </div>
        </div>
    )
}

export default Content
