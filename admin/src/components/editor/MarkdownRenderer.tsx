import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { cn } from '@/lib/utils';

export function MarkdownRenderer({ content, className }: { content: string, className?: string }) {
  return (
    <div className={cn("prose prose-zinc prose-sm sm:prose-base max-w-none dark:prose-invert", className)}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]} 
        rehypePlugins={[rehypeSanitize]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
