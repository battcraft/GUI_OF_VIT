
import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Send, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react';
import { SerialLogEntry } from '../types';

interface SerialMonitorProps {
  logs: SerialLogEntry[];
  onSendCommand: (cmd: string) => void;
  onClear: () => void;
  onClose: () => void;
}

const SerialMonitor: React.FC<SerialMonitorProps> = ({ logs, onSendCommand, onClear, onClose }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    if (scrollRef.current && !isMinimized) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isMinimized]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendCommand(input.trim());
      setInput('');
    }
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${isMinimized ? 'w-64' : 'w-full max-w-2xl'}`}>
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-black uppercase tracking-widest text-slate-300">Serial Pipeline</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsMinimized(!isMinimized)} className="p-1 hover:bg-slate-700 rounded">
              {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button onClick={onClear} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-rose-400" title="Clear Buffer">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Log Area */}
            <div 
              ref={scrollRef}
              className="h-80 overflow-y-auto p-4 font-mono text-[11px] space-y-1 bg-black/40"
            >
              {logs.length === 0 && (
                <div className="text-slate-600 italic">Listening for ingress...</div>
              )}
              {logs.map((entry, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-600 whitespace-nowrap">
                    [{new Date(entry.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                  </span>
                  <span className={entry.direction === 'in' ? 'text-emerald-500' : 'text-blue-400'}>
                    {entry.direction === 'in' ? '←' : '→'}
                  </span>
                  <span className="text-slate-200 break-all">{entry.text}</span>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-2 bg-slate-800/50 flex gap-2 border-t border-slate-700">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Send raw command..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500/50"
              />
              <button 
                type="submit" 
                className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default SerialMonitor;
