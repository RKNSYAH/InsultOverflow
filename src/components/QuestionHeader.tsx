interface QuestionHeaderProps {
    title: string;
    createdAt: string;
}

function relativeDate(value: string) {
    const elapsed = Math.max(0, Date.now() - Date.parse(value));
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
}

export default function QuestionHeader({ title, createdAt }: QuestionHeaderProps) {
    const relative = relativeDate(createdAt);
    return (
        <div className="pl-4 pt-4 sm:pl-8 sm:pt-6">
            <h1 className="mb-4 font-header text-3xl font-normal leading-snug text-ink-secondary">{title}</h1>
            <div className="mb-2 flex flex-wrap items-center gap-1 border-b border-border pb-2">
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="mr-0.5 text-xs font-normal text-ink-muted">Asked</span>
                    <time dateTime={createdAt} className="text-xs text-ink-secondary">{relative}</time>
                </div>
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="mr-0.5 text-xs font-normal text-ink-muted">Modified</span>
                    <time dateTime={createdAt} className="text-xs text-ink-secondary">{relative}</time>
                </div>
                <div className="flex items-center gap-1 mb-2 mr-4">
                    <span className="mr-0.5 text-xs font-normal text-ink-muted">Viewed</span>
                    <span className="text-xs text-ink-secondary">1 time</span>
                </div>
            </div>
        </div>
    );
}
