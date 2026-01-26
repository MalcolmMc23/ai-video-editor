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
            ? "bg-[#282825] text-white"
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
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: draft.trim(),
    };

    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content: "this is a test",
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setDraft("");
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
