import React, { useEffect, useRef } from 'react';
import { AdvisorMessage } from '../types';
import { Bot, Sparkles } from 'lucide-react';

interface AdvisorPanelProps {
  messages: AdvisorMessage[];
  loading: boolean;
}

export const AdvisorPanel: React.FC<AdvisorPanelProps> = ({ messages, loading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 w-80 shadow-2xl z-20">
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="text-purple-400" />
          <h2 className="cinzel text-lg font-bold text-slate-200">Royal Advisor</h2>
        </div>
        {loading && <Sparkles size={16} className="text-amber-400 animate-spin" />}
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-600 italic text-sm mt-10">
            The advisor is currently reviewing your ledgers...
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className="animate-fade-in bg-slate-800/80 p-3 rounded-br-xl rounded-tl-xl rounded-tr-xl border border-slate-700/50 relative ml-2">
            <div className="absolute top-0 left-0 -ml-2 w-2 h-2">
                <div className="absolute right-0 top-0 border-t-[8px] border-r-[8px] border-t-slate-800 border-r-transparent rotate-90"></div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed font-serif">
              "{msg.text}"
            </p>
            <span className="text-[10px] text-slate-600 block mt-2 text-right">
              {new Date(msg.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <p className="text-xs text-slate-500 text-center">
          Powered by Gemini 3 Flash
        </p>
      </div>
    </div>
  );
};
