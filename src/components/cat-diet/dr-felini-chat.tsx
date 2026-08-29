"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { chatWithDrFelini } from "@/app/actions";
import { type Ingredient } from "@/lib/types";

interface DrFeliniChatProps {
  ingredients: Ingredient[];
}

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function DrFeliniChat({ ingredients }: DrFeliniChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: 'Hello! I am Dr. Felini, an expert in feline nutrition. Do you need any help or recommendations regarding your recipe?' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const recipeString = ingredients
        .map((i) => `${i.name}: ${i.amount_g}g`)
        .join(", ");

      const apiMessages = newMessages.map(m => ({
        role: m.role,
        content: [{ text: m.content }]
      }));

      const result = await chatWithDrFelini(apiMessages, recipeString);

      if (result.success && result.message) {
        setMessages([...newMessages, { role: 'model', content: result.message }]);
      } else {
        setMessages([...newMessages, { role: 'model', content: 'Sorry, an error occurred while processing. Please try again.' }]);
      }
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'model', content: 'Sorry, an error occurred while processing. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 rounded-full px-6 shadow-lg bg-[#00b300] hover:bg-[#009900] text-white flex items-center gap-3 z-50"
        >
          <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full shrink-0">
            <span className="text-[#00b300] font-bold text-sm">Dr</span>
          </div>
          <span className="font-semibold text-lg">Dr Felini Chat</span>
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 h-[500px] bg-background border rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
          {/* Header */}
          <div className="bg-[#00b300] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full shrink-0">
                <span className="text-[#00b300] font-bold text-sm">Dr</span>
              </div>
              <span className="font-semibold text-lg">Dr Felini Chat</span>
            </div>
            <Button variant="ghost" size="icon" className="text-white hover:bg-[#009900] rounded-full h-8 w-8" onClick={() => setIsOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900" ref={scrollAreaRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.role === 'user' ? 'bg-[#00b300] text-white rounded-br-none' : 'bg-white dark:bg-slate-800 border text-foreground rounded-bl-none shadow-sm'}`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 border text-foreground rounded-2xl rounded-bl-none px-4 py-2 shadow-sm flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#00b300]" />
                  <span className="text-sm text-muted-foreground">Typing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-3 bg-background border-t">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full bg-slate-100 dark:bg-slate-800 border-transparent focus-visible:ring-[#00b300]"
                disabled={isLoading}
              />
              <Button type="submit" size="icon" className="rounded-full bg-[#00b300] hover:bg-[#009900] text-white shrink-0" disabled={!input.trim() || isLoading}>
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
