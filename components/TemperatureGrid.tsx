
import React from 'react';
import { Thermometer } from 'lucide-react';

interface TemperatureGridProps {
  temperatures: number[] | undefined;
}

const TemperatureGrid: React.FC<TemperatureGridProps> = ({ temperatures }) => {
  if (!temperatures || temperatures.length === 0) {
    return (
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-full flex flex-col items-center justify-center text-slate-600 border-dashed">
        <Thermometer className="w-10 h-10 mb-3 opacity-20 animate-pulse" />
        <p className="text-xs font-bold tracking-widest uppercase">Waiting for Thermal Sync...</p>
      </div>
    );
  }

  const getTempColor = (temp: number) => {
    if (temp > 85) return 'text-rose-500 border-rose-500/40 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.2)]';
    if (temp > 70) return 'text-rose-400 border-rose-400/30 bg-rose-400/5';
    if (temp > 50) return 'text-amber-500 border-amber-500/30 bg-amber-500/5';
    if (temp < 10) return 'text-blue-400 border-blue-500/30 bg-blue-500/5';
    return 'text-slate-300 border-slate-800 bg-slate-800/30';
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-300 font-bold flex items-center gap-2">
          <Thermometer className="w-5 h-5 text-rose-500" />
          Thermal Matrix
        </h3>
        <div className="px-2 py-1 rounded bg-slate-800 border border-slate-700">
           <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-bold">16-CH MUXED</span>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {temperatures.slice(0, 16).map((temp, i) => (
          <div 
            key={i} 
            className={`p-3 rounded-xl border transition-all duration-300 flex flex-col items-center justify-center group hover:scale-105 ${getTempColor(temp)}`}
          >
            <span className="text-[8px] opacity-40 font-black mb-1">CH{i}</span>
            <span className="text-sm font-black font-mono tracking-tighter">{temp.toFixed(1)}°</span>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-800/50 flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-600" /> <span>Idle</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> <span>Heat</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" /> <span>Danger</span>
        </div>
      </div>
    </div>
  );
};

export default TemperatureGrid;
