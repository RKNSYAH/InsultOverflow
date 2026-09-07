import Answers from "./Answers";
import Question from "./Question";
import QuestionHeader from "./QuestionHeader";
import RightSidebar from "./RightSidebar";

function Content() {

    return (
        <div className="">
            <QuestionHeader />
            <div className="grid grid-cols-[minmax(0,1fr)_300px] [@media(max-width:1100px)]:grid-cols-[minmax(0,1fr)]">
                <div className="min-w-0">
                    <Question />
                    <Answers />
                </div>
                <RightSidebar />
            </div>
        </div>
    )
}

export default Content
