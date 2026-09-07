import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

interface PostBodyProps {
    children: string;
}

function PostBody({ children }: PostBodyProps) {
    return (
        <div className="question-body text-[15px] leading-6 text-[#232629] [&_a]:text-[#0066cc] [&_a]:underline hover:[&_a]:text-[#0a95ff] [&_blockquote]:mb-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#d6d9dc] [&_blockquote]:pl-4 [&_blockquote]:text-[#3b4045] [&_hr]:my-4 [&_hr]:border-[#d6d9dc] [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-8 [&_p]:mb-4 [&_table]:mb-4 [&_table]:border-collapse [&_td]:border [&_td]:border-[#d6d9dc] [&_td]:p-2 [&_th]:border [&_th]:border-[#d6d9dc] [&_th]:bg-[#f6f6f6] [&_th]:p-2 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-8">
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} skipHtml>
                {children}
            </Markdown>
        </div>
    );
}

export default PostBody;
