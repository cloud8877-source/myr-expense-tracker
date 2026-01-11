"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, ArrowUp, Sparkles, Bot } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatProps {
  selectedMonth: Date;
}

export function AIChat({ selectedMonth }: AIChatProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your budget coach. Ask me anything about your spending, budgets, or tips to save money! 💰",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: format(selectedMonth, "yyyy-MM-dd"),
          message: userMessage,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, I couldn't process that. Please try again." },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.response },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Oops! Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2 rounded-full shadow-sm hover:shadow-md transition-all">
          <Sparkles className="h-4 w-4 text-blue-500" />
          Ask Coach
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-[400px] flex flex-col p-0 gap-0 border-l border-black/5 dark:border-white/10 sm:rounded-l-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <SheetHeader className="px-4 py-3 border-b border-black/5 dark:border-white/5 bg-white/80 dark:bg-[#1c1c1e]/80 backdrop-blur-xl sticky top-0 z-10">
          <div className="flex flex-col items-center justify-center">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 mb-2">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <SheetTitle className="text-sm font-semibold">Budget Coach</SheetTitle>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
              {format(selectedMonth, "MMMM yyyy")}
            </p>
          </div>
        </SheetHeader>

        {/* Chat Area */}
        <ScrollArea className="flex-1 bg-white dark:bg-[#000000]">
          <div className="flex flex-col gap-2 p-4 min-h-full justify-end">
            <div className="flex-1" /> {/* Spacer to push messages down if few */}
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={index}
                  className={cn(
                    "flex w-full animate-in slide-in-from-bottom-2 duration-300",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] px-4 py-2 text-[15px] leading-snug shadow-sm",
                      isUser
                        ? "bg-[#007AFF] text-white rounded-[20px] rounded-br-[4px]"
                        : "bg-[#E9E9EB] text-black dark:bg-[#262628] dark:text-white rounded-[20px] rounded-bl-[4px]"
                    )}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}
            
            {loading && (
              <div className="flex justify-start animate-in fade-in duration-300">
                <div className="bg-[#E9E9EB] dark:bg-[#262628] rounded-[20px] rounded-bl-[4px] px-4 py-3 flex items-center gap-1 shadow-sm">
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 bg-white/80 dark:bg-[#1c1c1e]/80 backdrop-blur-xl border-t border-black/5 dark:border-white/5">
          <div className="relative flex items-center">
            <Input
              placeholder="Ask about your budget..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              className="pr-10 rounded-full border-black/10 dark:border-white/10 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 dark:focus-visible:border-white/20 h-10 shadow-none"
            />
            <Button 
              size="icon" 
              onClick={handleSend} 
              disabled={loading || !input.trim()}
              className={cn(
                "absolute right-1 h-8 w-8 rounded-full transition-all duration-200",
                input.trim() 
                  ? "bg-[#007AFF] hover:bg-[#007AFF] text-white" 
                  : "bg-transparent text-slate-300 hover:bg-transparent"
              )}
            >
              <ArrowUp className="h-5 w-5" strokeWidth={3} />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

