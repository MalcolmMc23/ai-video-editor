"use client";

import { type FormEvent, useState } from "react";

import Button from "@/components/Button";
import Textarea from "@/components/Textarea";
import { cn } from "@/lib/utils";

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
            ? "bg-white text-text-primary"
            : "bg-white/10 text-white"
        )}
      >
        {content}
      </div>
    </div>
  );
}

export default function AiChatPanel({ className, variant = "default" }: AiChatPanelProps) {
  const [draft, setDraft] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDraft("");
  };

  return (
    <section
      className={cn(
        "flex flex-col text-white",
        variant === "default" && "rounded-2xl border border-border bg-chat-box p-4 lg:p-5",
        variant === "embedded" && "bg-transparent border-none shadow-none p-4 lg:p-5",
        className
      )}
    >
      <header className="mb-4 space-y-2">
        <span className="inline-flex w-fit rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/70">
          AI Chat
        </span>
        <div>
          <h2 className="text-sm font-medium text-white">AI Director</h2>
          <p className="text-xs text-white/70">
            Describe the video you want to make
          </p>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {seedMessages.map((message) => (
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
          className="min-h-[88px] bg-white/95 text-text-primary pr-12 resize-none"
        />
        <button
          type="submit"
          className={cn(
            "absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
            draft.trim() 
              ? "bg-accent text-white hover:bg-[#1a5a42]" 
              : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
          )}
          disabled={!draft.trim()}
        >
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 16 16" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="translate-x-[-1px] translate-y-[1px]"
          >
            <path 
              d="M3.33331 8.00004H12.6666M12.6666 8.00004L8.66665 4.00004M12.6666 8.00004L8.66665 12" 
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
