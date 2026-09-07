export default function QuestionHeader() {
    return (
        <div className="pl-4 pt-4 sm:pl-8 sm:pt-6">
            <h3 className="text-3xl font-normal mb-4 text-gray-800 font-heading leading-snug">Echart tootltip settings</h3>
            <div className="flex flex-wrap items-center gap-1 mb-2 border-b border-gray-300 pb-2">
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="font-normal mr-0.5 text-xs text-gray-500">Asked</span>
                    <time dateTime="2023-06-15T12:00:00Z" className="text-xs text-gray-800">3 Years, 2 Months ago</time>
                </div>
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="font-normal mr-0.5 text-xs text-gray-500">Modified</span>
                    <time dateTime="2023-06-15T12:00:00Z" className="text-xs text-gray-800">Today</time>
                </div>
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="font-normal mr-0.5 text-xs text-gray-500">Viewed</span>
                    <time dateTime="2023-06-15T12:00:00Z" className="text-xs text-gray-800">1.2k times</time>
                </div>
            </div>
        </div>
    );
}
