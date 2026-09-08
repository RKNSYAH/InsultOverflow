import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

interface PostBodyProps {
    children: string;
}

function PostBody({ children }: PostBodyProps) {
    return (
        <div className="question-body min-w-0 wrap-anywhere text-[15px] leading-6 text-ink [&_a]:text-primary [&_a]:underline hover:[&_a]:text-primary-hover [&_blockquote]:mb-4 [&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-ink-secondary [&_hr]:my-4 [&_hr]:border-border [&_img]:h-auto [&_img]:max-w-full [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-8 [&_p]:mb-4 [&_table]:mb-4 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:bg-surface-code [&_th]:p-2 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-8">
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} skipHtml>
                {children}
            </Markdown>
        </div>
    );
}

export default PostBody;
