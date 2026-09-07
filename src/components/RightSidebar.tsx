import { useLayoutEffect, useRef } from "react";

const relatedQuestions = [
    { votes: 5, title: "How to customize the tooltip in ECharts?", answered: true },
    { votes: 2, title: "ECharts tooltip formatter with multiple series", answered: true },
    { votes: 0, title: "Change tooltip position in an ECharts line chart", answered: false },
    { votes: 8, title: "How can I change the font size of an ECharts tooltip?", answered: true },
    { votes: 1, title: "ECharts: show tooltip only on hover over a point", answered: false },
    { votes: 3, title: "Custom HTML tooltip with Apache ECharts", answered: true },
];

const networkQuestions = [
    { site: "math", mark: "M", color: "text-[#a13c36]", title: "When does a sequence of continuous functions have a continuous limit?" },
    { site: "diy", mark: "D", color: "text-[#b06a32]", title: "How can I find the source of a slow leak under a sink?" },
    { site: "english", mark: "E", color: "text-[#4a6075]", title: "Is there a word for a solution that creates a different problem?" },
    { site: "physics", mark: "P", color: "text-[#277c95]", title: "Why does the sky look darker at higher altitudes?" },
    { site: "scifi", mark: "S", color: "text-[#697d38]", title: "Short story about a computer that tries to answer every question" },
];

function searchLink(site: string, title: string) {
    return `https://${site === "stackoverflow" ? "stackoverflow.com" : `${site}.stackexchange.com`}/search?q=${encodeURIComponent(title)}`;
}

export default function RightSidebar() {
    const sidebarRef = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        const sidebar = sidebarRef.current;
        if (!sidebar) return;

        // A negative top lets tall sidebars scroll to their bottom before sticking.
        const observer = new ResizeObserver(() => {
            sidebar.style.setProperty("--sidebar-height", `${sidebar.getBoundingClientRect().height}px`);
        });
        observer.observe(sidebar);
        return () => observer.disconnect();
    }, []);

    return (
        <aside ref={sidebarRef} className="sticky top-[min(24px,calc(100dvh-var(--sidebar-height,0px)-24px))] self-start pb-8 text-[13px] leading-[1.4] text-[#3b4045] [@media(max-width:1100px)]:hidden [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[#0074cc]" aria-label="Community and related questions">
            <div className="mb-6 overflow-hidden rounded-[3px] border border-[#f1e5bc] bg-[#fdf7e2] shadow-[0_1px_2px_rgb(0_0_0/5%)] [&_h2]:border-b [&_h2]:border-[#f1e5bc] [&_h2]:bg-[#fbf3d5] [&_h2]:px-4 [&_h2]:py-3 [&_h2]:text-xs [&_h2]:font-bold [&_section+section]:border-t [&_section+section]:border-[#f1e5bc] [&_ul]:px-4 [&_ul]:py-3 [&_li]:flex [&_li]:items-start [&_li]:gap-2 [&_li+li]:mt-3 [&_a:hover]:text-[#0c0d0e] [&_a:hover]:underline">
                <section aria-labelledby="blog-heading">
                    <h2 id="blog-heading">The Overflow Blog</h2>
                    <ul>
                        <li><span className="flex-[0_0_14px] text-base leading-4.5 text-[#232629]" aria-hidden="true">&#9998;</span><a href="https://stackoverflow.blog/">Building better tools for developers, one question at a time</a></li>
                        <li><span className="flex-[0_0_14px] text-base leading-4.5 text-[#232629]" aria-hidden="true">&#9998;</span><a href="https://stackoverflow.blog/">What makes a great developer experience?</a></li>
                    </ul>
                </section>
                <section aria-labelledby="meta-heading">
                    <h2 id="meta-heading">Featured on Meta</h2>
                    <ul>
                        <li><span className="flex-[0_0_14px] text-base leading-4.5 text-[#6a737c]" aria-hidden="true">&#9636;</span><a href="https://meta.stackoverflow.com/">Help shape the future of the Stack Overflow community</a></li>
                        <li><span className="flex-[0_0_14px] text-base leading-4.5 text-[#6a737c]" aria-hidden="true">&#9636;</span><a href="https://meta.stackoverflow.com/">Community discussions and updates</a></li>
                    </ul>
                </section>
            </div>
            <section className="[&_a]:text-[#0074cc] [&_a:hover]:text-[#0a95ff]" aria-labelledby="related-heading">
                <h2 className="mb-4 text-[19px] font-normal" id="related-heading">Related</h2>
                <ul>
                    {relatedQuestions.map(({ votes, title, answered }) => (
                        <li className="mb-3 grid grid-cols-[38px_minmax(0,1fr)] items-start gap-3" key={title}>
                            <span className={`rounded-xs py-0.75 text-center text-xs ${answered ? "bg-[#2f6f44] text-white" : "bg-[#f1f2f3] text-[#525960]"}`} aria-label={`${votes} votes${answered ? ", accepted answer" : ""}`}>{votes}</span>
                            <a href={searchLink("stackoverflow", title)}>{title}</a>
                        </li>
                    ))}
                </ul>
            </section>
            <section className="mt-6 [&_a]:text-[#0074cc] [&_a:hover]:text-[#0a95ff]" aria-labelledby="network-heading">
                <h2 className="mb-4 text-[19px] font-normal" id="network-heading">Hot Network Questions</h2>
                <ul>
                    {networkQuestions.map(({ site, mark, color, title }) => (
                        <li className="mb-3 grid grid-cols-[16px_minmax(0,1fr)] gap-2" key={title}>
                            <span className={`text-center font-[Georgia,serif] text-sm leading-normal font-bold ${color}`} aria-hidden="true">{mark}</span>
                            <a href={searchLink(site, title)}>{title}</a>
                        </li>
                    ))}
                </ul>
                <a className="ml-6 inline-block text-xs" href="https://stackexchange.com/questions?tab=hot">more hot questions</a>
            </section>
        </aside>
    );
}
