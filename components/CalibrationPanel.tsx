
import React, { useState } from 'react';
import { Settings, Save, Database, Terminal, RefreshCw, HardDrive, Play, Square, FileText } from 'lucide-react';
import { CalibrationConfig } from '../types';

interface Props {
  config: CalibrationConfig;
  onSave: (config: CalibrationConfig) => void;
  onFetchLogs: () => void;
  onStartLog: () => void;
  onStopLog: () => void;
  onRecalibrate: () => void;
  isRecording: boolean;
  sdActive: boolean;
}

const CalibrationPanel: React.FC<Props> = ({ 
  config, onSave, onFetchLogs, onStartLog, onStopLog, onRecalibrate, isRecording, sdActive 
}) => {
  const [localConfig, setLocalConfig] = useState(config);

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-300 font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-400" />
          System Tuning
        </h3>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${sdActive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
          <HardDrive className={`w-3.5 h-3.5 ${isRecording ? 'animate-pulse text-rose-500' : ''}`} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            SD: {sdActive ? (isRecording ? 'REC' : 'Idle') : 'Err'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 uppercase font-black">Volt Factor</label>
          <input 
            type="number" 
            value={localConfig.voltCal}
            onChange={e => setLocalConfig({...localConfig, voltCal: parseFloat(e.target.value)})}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-blue-400 outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 uppercase font-black">Curr Factor</label>
          <input 
            type="number" 
            value={localConfig.currCal}
            onChange={e => setLocalConfig({...localConfig, currCal: parseFloat(e.target.value)})}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-emerald-400 outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="space-y-1.5 opacity-60">
          <label className="text-[10px] text-slate-500 uppercase font-black">Shunt Res (Ω)</label>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-slate-400">0.50</div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 uppercase font-black">Temp Shift</label>
          <input 
            type="number" 
            value={localConfig.tempOffset}
            onChange={e => setLocalConfig({...localConfig, tempOffset: parseFloat(e.target.value)})}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-rose-400 outline-none focus:border-rose-500/50"
          />
        </div>
      </div>

      <div className="flex gap-3 mb-8">
        <button 
          onClick={() => onSave(localConfig)}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-900/20"
        >
          <Save className="w-4 h-4" />
          Apply
        </button>
        <button 
          onClick={onRecalibrate}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 rounded-2xl flex items-center justify-center transition-all active:scale-95"
          title="Zero Current Sensor"
        >
          <RefreshCw className="w-4 h-4 text-emerald-400" />
        </button>
      </div>

      <div className="mt-auto space-y-4 pt-6 border-t border-slate-800/50">
        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
          <Database className="w-3.5 h-3.5" />
          SD Log Control
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {!isRecording ? (
            <button 
              onClick={onStartLog}
              disabled={!sdActive}
              className="flex flex-col items-center justify-center gap-1 bg-emerald-500/10 hover:bg-emerald-500/20 disabled:opacity-20 text-emerald-400 font-bold py-3 rounded-xl transition-all border border-emerald-500/20"
            >
              <Play className="w-4 h-4" />
              <span className="text-[10px]">START</span>
            </button>
          ) : (
            <button 
              onClick={onStopLog}
              className="flex flex-col items-center justify-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold py-3 rounded-xl transition-all border border-rose-500/20"
            >
              <Square className="w-4 h-4" />
              <span className="text-[10px]">STOP</span>
            </button>
          )}
          
          <button 
            onClick={onFetchLogs}
            disabled={!sdActive || isRecording}
            className="flex flex-col items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 font-bold py-3 rounded-xl transition-all border border-slate-700/50"
          >
            <FileText className="w-4 h-4 text-blue-400" />
            <span className="text-[10px]">READ</span>
          </button>

          <button 
            disabled={true}
            className="flex flex-col items-center justify-center gap-1 bg-slate-900 text-slate-700 font-bold py-3 rounded-xl border border-slate-800/50 cursor-not-allowed"
          >
            <Database className="w-4 h-4" />
            <span className="text-[10px]">STATS</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[9px] text-slate-600 font-bold uppercase tracking-widest">
        <Terminal className="w-3 h-3" />
        <span>HW Stream Healthy • Link Secure</span>
      </div>
    </div>
  );
};

export default CalibrationPanel;
