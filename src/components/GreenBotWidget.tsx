import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2, Sprout } from 'lucide-react';
import type { ChatMessage, Language } from '../types';

interface GreenBotWidgetProps {
  language: Language;
}

const SUGGESTIONS_EN = [
  'How do carbon credits work?',
  'Bamboo vs Mango for 2 acres?',
  'How to increase sapling survival?',
  'When are farmer payments sent?',
];

const SUGGESTIONS_HI = [
  'कार्बन क्रेडिट कैसे काम करता है?',
  '2 एकड़ के लिए बांस या आम?',
  'पौधों की जीवित दर कैसे बढ़ाएं?',
  'किसानों को भुगतान कब मिलता है?',
];

export const GreenBotWidget: React.FC<GreenBotWidgetProps> = ({ language }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        language === 'hi'
          ? 'नमस्ते! मैं GreenBot हूँ। आप मुझसे कार्बन क्रेडिट, बांस या फलदार पेड़ों की देखभाल, पंजीकरण या वार्षिक भुगतान के बारे में सरल हिंदी या अंग्रेज़ी में पूछ सकते हैं।'
          : 'Namaste! I am GreenBot. Ask me anything about carbon credits, choosing bamboo or fruit trees, plantation care, registration, or annual payments in English or Hindi.',
      timestamp: 'Now',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textOverride?: string) => {
    const clean = (textOverride ?? input).trim();
    if (!clean || loading) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: nowLabel,
    };

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome' && !m.error)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: historySnapshot,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'GreenBot could not respond.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(data.reply || ''),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      const errText =
        err instanceof Error
          ? err.message
          : language === 'hi'
            ? 'उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।'
            : 'Could not reach GreenBot right now. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: errText,
          error: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = language === 'hi' ? SUGGESTIONS_HI : SUGGESTIONS_EN;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {open ? (
        <div className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[80vh] bg-white border border-neutral-200 rounded-xl shadow-xl flex flex-col overflow-hidden animate-panel-enter">
          <div className="px-4 py-3 bg-[#14532D] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Sprout className="w-4 h-4 text-[#86EFAC]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">GreenBot</p>
                <p className="text-[11px] text-white/80 leading-tight truncate">
                  {language === 'hi' ? 'हिंदी और English कृषि सहायक' : 'Hindi & English Agroforestry Guide'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close GreenBot"
              className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#14532D] text-white'
                      : m.error
                        ? 'bg-red-50 text-red-800 border border-red-200'
                        : 'bg-white text-[#1F2937] border border-neutral-200'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-neutral-400 mt-1 px-1 tabular-nums">{m.timestamp}</span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-neutral-500 px-2 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#16A34A]" />
                <span>{language === 'hi' ? 'GreenBot उत्तर लिख रहा है...' : 'GreenBot is thinking...'}</span>
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="px-3 py-2 bg-white border-t border-neutral-100 flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="text-left text-[11px] text-[#14532D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-md px-2 py-1 transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-neutral-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={language === 'hi' ? 'अपना सवाल यहाँ लिखें...' : 'Ask GreenBot in English or Hindi...'}
              className="flex-1 text-sm px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]"
              maxLength={800}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="px-3 py-2 bg-[#14532D] text-white rounded-lg hover:bg-[#166534] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg shadow-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4 text-[#86EFAC]" />
          <span>{language === 'hi' ? 'GreenBot से पूछें' : 'Ask GreenBot'}</span>
        </button>
      )}
    </div>
  );
};
