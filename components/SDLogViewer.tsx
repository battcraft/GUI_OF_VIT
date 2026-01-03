
import React from 'react';
import { ArrowLeft, Download, Trash2, FileText, Database, XCircle, Trash } from 'lucide-react';
import { SDLogRow } from '../types';

interface SDLogViewerProps {
  logs: SDLogRow[];
  onClose: () => void;
  onClear: () => void;
  onStopFetching: () => void;
  onClearHardware: () => void;
  isFetching: boolean;
}

const SDLogViewer: React.FC<SDLogViewerProps> = ({ logs, onClose, onClear, onStopFetching, onClearHardware, isFetching }) => {
  const exportLogs = () => {
    const headers = "Time(ms),Vrms,Irms,P(W),Wh," + Array.from({length: 16}, (_, i) => `T${i}`).join(",") + "\n";
    const csvContent = logs.map(row => 
      `${row.timeMs},${row.vRms},${row.iRms},${row.p},${row.wh},${row.temps.join(",")}`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `voltmaster_export_${Date.now()}.csv`;
    link.click();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
              <Database className="w-6 h-6 text-blue-500" />
              Storage Explorer
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              Historical Registry • {logs.length} Blocks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isFetching && (
            <button 
              onClick={onStopFetching}
              className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl text-sm font-bold transition-all border border-rose-500/20"
            >
              <XCircle className="w-4 h-4" /> Stop Sync
            </button>
          )}
          {!isFetching && (
            <>
              <button 
                onClick={onClearHardware}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl text-sm font-bold transition-all border border-amber-500/20"
                title="Wipe HW log.csv"
              >
                <Trash className="w-4 h-4" /> Purge HW
              </button>
              {logs.length > 0 && (
                <>
                  <button 
                    onClick={exportLogs}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-900/20"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                  <button 
                    onClick={onClear}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-sm font-bold transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> Flush UI
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {isFetching && (
        <div className="py-20 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText className="w-8 h-8 text-blue-400 animate-pulse" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-white font-black text-xl tracking-tight mb-1">
              Synchronizing Storage
            </p>
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm font-mono font-bold border border-blue-500/20">
                {logs.length.toLocaleString()} Records
              </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              Live Stream via USB Pipeline
            </p>
          </div>
        </div>
      )}

      {!isFetching && logs.length === 0 ? (
        <div className="py-20 text-center space-y-4 opacity-50">
          <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <Database className="w-8 h-8 text-slate-500" />
          </div>
          <p className="text-slate-400 font-medium italic">Repository is currently empty or not synced.</p>
        </div>
      ) : (
        !isFetching && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/20">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-950/50">
                <tr>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800">Uptime</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800 text-blue-400">Vrms</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800 text-emerald-400">Irms</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800">Power</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800">Net Energy</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-500 border-b border-slate-800">Peak Temp</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs">
                {logs.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors border-b border-slate-800/50">
                    <td className="px-4 py-3 text-slate-500">{row.timeMs}ms</td>
                    <td className="px-4 py-3 text-blue-400 font-bold">{row.vRms.toFixed(1)}V</td>
                    <td className="px-4 py-3 text-emerald-400 font-bold">{row.iRms.toFixed(3)}A</td>
                    <td className="px-4 py-3 text-white">{row.p.toFixed(1)}W</td>
                    <td className="px-4 py-3 text-slate-400">{row.wh.toFixed(3)}Wh</td>
                    <td className="px-4 py-3">
                      <span className={`font-bold px-2 py-0.5 rounded ${Math.max(...row.temps) > 60 ? 'bg-rose-500/20 text-rose-400' : 'text-slate-500'}`}>
                        {Math.max(...row.temps).toFixed(1)}°C
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};

export default SDLogViewer;
