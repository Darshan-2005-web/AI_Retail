import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([{
    id: '1',
    role: 'model',
    text: 'Hello! I am your AI Retail Assistant. I can help you analyze inventory trends, suggest restocking strategies, or answer questions about your products. How can I help you today?'
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const chat = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: {
          systemInstruction: "You are an expert retail inventory AI assistant. Help the user analyze their stock, predict demand, and optimize their retail operations. Be concise, professional, and insightful.",
        }
      });

      // Send the history (simplified for this demo, usually we'd pass the full history to the chat object)
      const response = await chat.sendMessage({ message: userMessage });
      
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: response.text || "I'm sorry, I couldn't process that request." 
      }]);
    } catch (error) {
      console.error("Error calling Gemini:", error);
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: "I encountered an error connecting to the AI service. Please try again later." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-[#e6d5c3] overflow-hidden">
      <div className="p-6 border-b border-[#e6d5c3] bg-[#fcfbf9] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#8b5a2b]/10 rounded-xl flex items-center justify-center text-[#8b5a2b]">
          <Bot size={24} />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[#2c241b]">Retail AI Assistant</h2>
          <p className="text-sm text-[#6b5b4b]">Powered by Gemini 3.1 Pro</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-[#2c241b] text-[#fcfbf9]' : 'bg-[#8b5a2b]/10 text-[#8b5a2b]'
            }`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-[#8b5a2b] text-[#fcfbf9] rounded-tr-none' 
                : 'bg-[#f4ebe1] border border-[#e6d5c3] text-[#2c241b] rounded-tl-none'
            }`}>
              {msg.role === 'user' ? (
                <p className="text-sm font-light">{msg.text}</p>
              ) : (
                <div className="text-sm prose prose-stone prose-sm max-w-none font-light">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-[#8b5a2b]/10 text-[#8b5a2b] flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="bg-[#f4ebe1] border border-[#e6d5c3] rounded-2xl rounded-tl-none p-4 flex items-center gap-2 text-[#6b5b4b]">
              <Loader2 size={16} className="animate-spin" />
              <span className="text-sm font-light">Analyzing inventory data...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-[#e6d5c3] bg-white">
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your inventory, demand predictions, or restocking strategies..."
            className="flex-1 bg-[#fcfbf9] border border-[#e6d5c3] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b5a2b] focus:border-transparent transition-all text-[#2c241b] placeholder:text-[#6b5b4b]/50"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-[#2c241b] hover:bg-[#4a3b2c] disabled:bg-[#e6d5c3] disabled:cursor-not-allowed text-[#fcfbf9] w-12 rounded-xl flex items-center justify-center transition-colors shadow-sm"
          >
            <Send size={18} className={input.trim() && !isLoading ? 'translate-x-0.5' : ''} />
          </button>
        </form>
      </div>
    </div>
  );
}
