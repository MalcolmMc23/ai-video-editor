import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

type MarkdownMessageProps = {
  content: string;
  className?: string;
};

export default function MarkdownMessage({ content, className }: MarkdownMessageProps) {
  return (
    <div className={cn("prose prose-invert max-w-none", className)}>
      <ReactMarkdown
        components={{
          // Style code blocks
          code: ({ className, children, ...props }) => {
            const isInline = !className;
            return isInline ? (
              <code
                className="bg-[#282825] text-white px-1.5 py-0.5 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            ) : (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          // Style pre blocks (code blocks)
          pre: ({ children }) => (
            <pre className="bg-[#282825] text-white p-4 rounded-lg overflow-x-auto my-2">
              {children}
            </pre>
          ),
          // Style paragraphs
          p: ({ children }) => <p className="mb-2 text-white">{children}</p>,
          // Style headers
          h1: ({ children }) => <h1 className="text-xl font-bold text-white mb-2 mt-4">{children}</h1>,
          h2: ({ children }) => <h2 className="text-lg font-bold text-white mb-2 mt-3">{children}</h2>,
          h3: ({ children }) => <h3 className="text-base font-bold text-white mb-2 mt-2">{children}</h3>,
          // Style lists
          ul: ({ children }) => <ul className="list-disc list-inside mb-2 text-white space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 text-white space-y-1">{children}</ol>,
          li: ({ children }) => <li className="text-white">{children}</li>,
          // Style links
          a: ({ href, children }) => (
            <a href={href} className="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
          // Style blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-white/30 pl-4 italic text-white/80 my-2">
              {children}
            </blockquote>
          ),
          // Style horizontal rules
          hr: () => <hr className="border-white/20 my-4" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
