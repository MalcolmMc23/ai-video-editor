"use client";

import { type FormEvent, useState, useRef } from "react";

import Textarea from "@/components/Textarea";
import { cn } from "@/lib/utils";
import MarkdownMessage from "./MarkdownMessage";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
};

type AiChatPanelProps = {
  className?: string;
  variant?: "default" | "embedded";
};

const seedMessages: ChatMessage[] = [
  {
    id: "user-1",
    role: "user",
    content: "Create a 30 second product launch for AniMate.",
  },
  {
    id: "assistant-1",
    role: "assistant",
    content: "Got it. I will draft a storyboard and timeline.",
  },
  {
    id: "assistant-2",
    role: "assistant",
    content: "Share any brand colors, logos, or voiceover notes.",
  },
];

function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm",
          isUser
            ? "bg-[#282825] text-white"
            : "bg-white/10 text-white"
        )}
      >
        {isUser ? (
          content
        ) : (
          <MarkdownMessage content={content} />
        )}
      </div>
    </div>
  );
}

export default function AiChatPanel({ className, variant = "default" }: AiChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || isStreaming) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: draft.trim(),
    };

    const assistantMessageId = `assistant-${Date.now()}`;
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
    };

    // Add user message and empty assistant message
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setDraft("");
    setIsStreaming(true);

    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No response body");
      }

      let accumulatedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") {
              break;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                accumulatedContent += parsed.content;
                // Update the assistant message incrementally
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: accumulatedContent }
                      : msg
                  )
                );
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        // Request was cancelled, ignore
        return;
      }
      // Update assistant message with error
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: `Error: ${error instanceof Error ? error.message : "Failed to get response"}` }
            : msg
        )
      );
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <section
      className={cn(
        "flex flex-col text-white",
        variant === "default" && "rounded-2xl border border-border bg-chat-box p-4 lg:p-5",
        variant === "embedded" && "bg-transparent border-none shadow-none px-4 pt-4 pb-3 lg:px-5 lg:pt-5 lg:pb-3",
        className
      )}
    >
      <header className="mb-4">
        <h2 className="text-sm font-medium text-white">Demo Video</h2>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
          />
        ))}
      </div>
      <form onSubmit={handleSubmit} className="mt-4 relative">
        <Textarea
          aria-label="Message"
          placeholder="Describe the video you want to make..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-h-[88px] !bg-[#282825] !text-white placeholder:!text-white/50 pr-12 resize-none !border-0 focus:!border-0 focus:!ring-2 focus:!ring-accent"
        />
        <button
          type="submit"
          className={cn(
            "absolute bottom-3 right-3 flex h-5 w-5 items-center justify-center rounded-full transition-colors",
            draft.trim() && !isStreaming
              ? "bg-[#92928E] text-white hover:bg-[#7a7a76]" 
              : "bg-[#92928E]/50 text-white/50 cursor-not-allowed"
          )}
          disabled={!draft.trim() || isStreaming}
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 16 16" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M8 12.6667V3.33337M8 3.33337L4 7.33337M8 3.33337L12 7.33337" 
              stroke="currentColor" 
              strokeWidth="1.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </form>
    </section>
  );
}
