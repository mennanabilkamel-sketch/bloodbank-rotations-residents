import React, { useState } from 'react';
import { AppData } from '../types';
import { askAssistant } from '../services/geminiService';
import { Bot, Send, Sparkles, Loader2 } from 'lucide-react';

interface AIAssistantProps {
  data: AppData;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ data }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse('');
    
    const answer = await askAssistant(query, data);
    
    setResponse(answer);
    setLoading(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-primary to-rose-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all z-50 flex items-center gap-2"
      >
        <Bot className="w-6 h-6" />
        <span className="font-medium pr-1">AI Helper</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col max-h-[600px] overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <h3 className="font-bold">Rotation Assistant</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          Close
        </button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto min-h-[300px] bg-slate-50">
        {!response && !loading && (
          <div className="text-center text-slate-500 mt-10 space-y-2">
            <Bot className="w-12 h-12 mx-auto text-slate-300" />
            <p>Ask me about the schedule!</p>
            <p className="text-xs text-slate-400">"Who is assigned next week?"<br/>"Draft a text to Alice."</p>
          </div>
        )}
        
        {loading && (
           <div className="flex justify-center items-center h-full">
             <Loader2 className="w-8 h-8 text-primary animate-spin" />
           </div>
        )}

        {response && (
          <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100 text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">
            {response}
          </div>
        )}
      </div>

      <form onSubmit={handleAsk} className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={loading || !query}
          className="bg-primary text-white p-2 rounded-lg hover:bg-rose-700 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};