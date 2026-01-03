
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Activity, 
  Cpu, 
  Usb,
  BatteryCharging,
  TrendingUp,
  Brain,
  ShieldCheck,
  Database,
  Unplug,
  RotateCcw,
  Loader2,
  Terminal as TerminalIcon
} from 'lucide-react';
import { ElectricalData, AIAnalysisResult, CalibrationConfig, SDLogRow, SerialLogEntry } from './types';
import { analyzeElectricalData } from './services/geminiService';
import { initDB, saveReading, getHistory } from './services/dbService';
import StatCard from './components/StatCard';
import VoltageChart from './components/VoltageChart';
import AIInsights from './components/AIInsights';
import PowerTriangle from './components/PowerTriangle';
import TemperatureGrid from './components/TemperatureGrid';
import CalibrationPanel from './components/CalibrationPanel';
import SDLogViewer from './components/SDLogViewer';
import SerialMonitor from './components/SerialMonitor';

const COST_PER_KWH = 0.15;
const VOLTAGE_THRESHOLD_HIGH = 252;
const VOLTAGE_THRESHOLD_LOW = 190;
const CURRENT_THRESHOLD_HIGH = 16.0;

const App: React.FC = () => {
  const [data, setData] = useState<ElectricalData[]>([]);
  const [isHardwareConnected, setIsHardwareConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string, type: 'info' | 'error' | 'success' | 'warning' } | null>(null);
  
  const [viewMode, setViewMode] = useState<'realtime' | 'logs'>('realtime');
  const [sdLogs, setSdLogs] = useState<SDLogRow[]>([]);
  const [isFetchingSD, setIsFetchingSD] = useState(false);
  
  // Serial Monitor State
  const [showMonitor, setShowMonitor] = useState(false);
  const [serialLogs, setSerialLogs] = useState<SerialLogEntry[]>([]);

  const isFetchingSDRef = useRef(false);
  const serialReaderRef = useRef<ReadableStreamDefaultReader<string> | null>(null);
  const serialWriterRef = useRef<WritableStreamDefaultWriter<string> | null>(null);
  const serialPortRef = useRef<any>(null);
  const fetchTimeoutRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [calib, setCalib] = useState<CalibrationConfig>({
    voltCal: 153.3,
    currCal: 30.0,
    tempOffset: 0.0,
    shuntRes: 0.5
  });

  const flashStatus = (text: string, type: 'info' | 'error' | 'success' | 'warning' = 'info') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const logSerial = (text: string, direction: 'in' | 'out') => {
    setSerialLogs(prev => [...prev.slice(-199), { timestamp: Date.now(), direction, text }]);
  };

  useEffect(() => {
    initDB().then(async (database) => {
      setDb(database);
      const history = await getHistory(database, 100);
      if (history.length > 0) setData(history);
    });
    
    return () => {
      disconnectSerial();
    };
  }, []);

  const handleSendCommand = async (cmd: string) => {
    if (!isHardwareConnected || !serialWriterRef.current) {
      flashStatus("Link inactive", "error");
      return;
    }
    try {
      const fullCmd = cmd.endsWith('\n') ? cmd : cmd + '\n';
      await serialWriterRef.current.write(fullCmd);
      logSerial(cmd.trim(), 'out');
    } catch (err) {
      flashStatus("Command transmit failed", "error");
    }
  };

  const handleRunAnalysis = async () => {
    if (data.length < 5) {
      flashStatus("Insufficient data for analysis", "info");
      return;
    }
    setLoadingAI(true);
    try {
      const result = await analyzeElectricalData(data);
      setAiResult(result);
      flashStatus("AI Analysis Complete", "success");
    } catch (error) {
      flashStatus("AI Engine Error", "error");
    } finally {
      setLoadingAI(false);
    }
  };

  const calculateDerivedMetrics = (json: any, prev: ElectricalData | null): ElectricalData => {
    const timestamp = Date.now();
    const voltage = json.Vrms ?? 0;
    const current = json.Irms ?? 0;
    const activePower = json.P ?? (voltage * current);
    const cumulativeEnergy = json.Wh ?? (prev?.energy || 0);
    const cumulativeCost = cumulativeEnergy * COST_PER_KWH;

    const apparentPower = voltage * current;
    const pf = apparentPower > 0 ? Math.min(1.0, activePower / apparentPower) : 1.0;
    const reactivePower = Math.sqrt(Math.max(0, Math.pow(apparentPower, 2) - Math.pow(activePower, 2)));

    const rawTemps = json.Temp || Array(16).fill(0);
    const correctedTemps = rawTemps.map((t: any) => (t === null ? 0 : Number(t)) + calib.tempOffset);
    
    let status: 'normal' | 'warning' | 'critical' = 'normal';
    if (voltage > VOLTAGE_THRESHOLD_HIGH || voltage < VOLTAGE_THRESHOLD_LOW || current > CURRENT_THRESHOLD_HIGH) {
      status = 'critical';
    }

    return {
      timestamp,
      voltage: parseFloat(voltage.toFixed(1)),
      current: parseFloat(current.toFixed(3)),
      frequency: 50.0,
      powerFactor: parseFloat(pf.toFixed(3)),
      activePower: parseFloat(activePower.toFixed(2)),
      reactivePower: parseFloat(reactivePower.toFixed(2)),
      apparentPower: parseFloat(apparentPower.toFixed(2)),
      energy: parseFloat(cumulativeEnergy.toFixed(6)),
      cost: parseFloat(cumulativeCost.toFixed(4)),
      status,
      vPeak: parseFloat((voltage * 1.414).toFixed(1)),
      temperatures: correctedTemps,
      sdStatus: json.sd === true || json.rec !== undefined
    };
  };

  const handleFetchSDLogs = () => {
    handleSendCommand('READ');
    setViewMode('logs');
    setSdLogs([]);
    setIsFetchingSD(true);
    isFetchingSDRef.current = true;
    
    if (fetchTimeoutRef.current) window.clearTimeout(fetchTimeoutRef.current);
    fetchTimeoutRef.current = window.setTimeout(() => {
      if (isFetchingSDRef.current) {
        setIsFetchingSD(false);
        isFetchingSDRef.current = false;
        flashStatus("SD Sync Timeout", "error");
      }
    }, 60000);
  };

  const stopFetchingManually = () => {
    setIsFetchingSD(false);
    isFetchingSDRef.current = false;
    if (fetchTimeoutRef.current) window.clearTimeout(fetchTimeoutRef.current);
    flashStatus("SD Sync Aborted", "info");
  };

  const disconnectSerial = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    try {
      if (serialReaderRef.current) {
        try { await serialReaderRef.current.cancel(); } catch (e) {}
        serialReaderRef.current.releaseLock();
        serialReaderRef.current = null;
      }
      if (serialWriterRef.current) {
        serialWriterRef.current.releaseLock();
        serialWriterRef.current = null;
      }
      if (serialPortRef.current) {
        try { await serialPortRef.current.close(); } catch (e) {}
        serialPortRef.current = null;
      }
    } catch (e) {
      console.warn("Disconnect cleanup:", e);
    } finally {
      setIsHardwareConnected(false);
      setIsConnecting(false);
      setIsRecording(false);
      setData([]);
    }
  };

  const connectSerial = async () => {
    if (isHardwareConnected || isConnecting) {
      await disconnectSerial();
      if (!isHardwareConnected) flashStatus("Link Terminated", "info");
      return;
    }

    setIsConnecting(true);
    abortControllerRef.current = new AbortController();

    try {
      const port = await (navigator as any).serial.requestPort();
      if (serialPortRef.current) await disconnectSerial();

      try {
        await port.open({ baudRate: 115200 });
      } catch (openError: any) {
        if (openError.name === 'InvalidStateError') {
          flashStatus("Port already busy.", "error");
          setIsConnecting(false);
          return;
        }
        throw openError;
      }

      serialPortRef.current = port;

      const encoder = new TextEncoderStream();
      encoder.readable.pipeTo(port.writable);
      serialWriterRef.current = encoder.writable.getWriter();

      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();
      serialReaderRef.current = reader;

      setIsHardwareConnected(true);
      setIsConnecting(false);
      flashStatus("Pipeline Linked @ 115200", "success");

      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split(/[\r\n]+/);
        buffer = lines.pop() || "";
        
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          
          // Log all ingress to monitor
          logSerial(trimmed, 'in');

          if (!trimmed.startsWith('{')) continue;

          try {
            const sanitized = trimmed
              .replace(/:\s*nan\b/gi, ': null')
              .replace(/(\d*\.?\d+)[a-zA-Z]+(?=[,}])/g, '$1') 
              .replace(/[\x00-\x1F\x7F-\x9F]/g, ""); 
            
            const json = JSON.parse(sanitized);
            
            if (json.type === 'log_start') {
              setIsFetchingSD(true);
              isFetchingSDRef.current = true;
              setSdLogs([]);
            } else if (json.type === 'log_data' && json.row) {
              const parts = json.row.split(',');
              if (parts.length >= 5) {
                const timeMs = parseInt(parts[0]);
                if (!isNaN(timeMs)) {
                  setSdLogs(prev => [...prev, {
                    timeMs,
                    vRms: parseFloat(parts[1]) || 0,
                    iRms: parseFloat(parts[2]) || 0,
                    p: parseFloat(parts[3]) || 0,
                    wh: parseFloat(parts[4]) || 0,
                    temps: parts.slice(5).map(t => parseFloat(t) || 0)
                  }]);
                }
              }
            } else if (json.type === 'log_end') {
              setIsFetchingSD(false);
              isFetchingSDRef.current = false;
              if (fetchTimeoutRef.current) window.clearTimeout(fetchTimeoutRef.current);
              flashStatus(`Sync Finished: ${json.rows} records`, "success");
            } else if (json.type === 'log_error') {
              setIsFetchingSD(false);
              isFetchingSDRef.current = false;
              flashStatus(json.message || "Archive Error", "error");
            } else if (json.Vrms !== undefined) {
              setIsRecording(json.rec === true);
              setData(prev => {
                const last = prev.length > 0 ? prev[prev.length - 1] : null;
                const nextReading = calculateDerivedMetrics(json, last);
                if (db) saveReading(db, nextReading);
                return [...prev, nextReading].slice(-100);
              });
            }
          } catch (e) {
            // Drop malformed JSON
          }
        }
      }
    } catch (err: any) {
      console.error("Serial connection error:", err);
      setIsConnecting(false);
      if (err.name === 'AbortError') {
        flashStatus("Selection Cancelled", "info");
      } else {
        flashStatus("Hardware Link Error", "error");
      }
      await disconnectSerial();
    }
  };

  const current = data[data.length - 1] || {
    voltage: 0, current: 0, activePower: 0, energy: 0, cost: 0, 
    powerFactor: 1.0, reactivePower: 0, apparentPower: 0, frequency: 50,
    status: 'normal' as const, temperatures: Array(16).fill(0), sdStatus: false
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className={`${isHardwareConnected ? 'bg-blue-600' : 'bg-slate-800'} p-3 rounded-2xl shadow-lg transition-all`}>
            {isHardwareConnected ? <Zap className="w-8 h-8 text-white" /> : <Unplug className="w-8 h-8 text-slate-400" />}
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tighter flex items-center gap-2 uppercase">
              VoltMaster Pro
              {isHardwareConnected && current.sdStatus && (
                <Database className={`w-5 h-5 ${isRecording ? 'text-rose-500 animate-pulse' : 'text-emerald-500'}`} />
              )}
            </h1>
            <p className="text-slate-500 text-sm font-medium flex items-center gap-2 font-mono uppercase tracking-tight">
              {isHardwareConnected ? 'Hub Ingress • 115200 Baud' : isConnecting ? 'Handshaking...' : 'Standby • HW Handshake Required'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {statusMsg && (
            <div className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all animate-in slide-in-from-right duration-300 ${
              statusMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
              statusMsg.type === 'error' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
              statusMsg.type === 'warning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              'bg-blue-500/10 text-blue-400 border-blue-500/20'
            }`}>
              {statusMsg.text}
            </div>
          )}
          
          {isHardwareConnected && (
            <>
              <button 
                onClick={() => setShowMonitor(!showMonitor)}
                title="Serial Monitor"
                className={`p-3 rounded-xl transition-all border ${showMonitor ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'}`}
              >
                <TerminalIcon className="w-5 h-5" />
              </button>
              <button 
                onClick={() => handleSendCommand('RESET')}
                title="Reset Energy Counter"
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-slate-700"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </>
          )}

          <button 
            onClick={connectSerial} 
            disabled={isConnecting}
            className={`px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 hover:scale-105 active:scale-95 ${isHardwareConnected ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-blue-600 text-white shadow-xl shadow-blue-900/20'} ${isConnecting ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isConnecting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Usb className="w-5 h-5" />}
            {isHardwareConnected ? "Terminate Link" : isConnecting ? "Linking..." : "Initialize Link"}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {!isHardwareConnected && !isConnecting && (
          <div className="bg-slate-900/50 border-2 border-dashed border-slate-800 rounded-3xl p-20 flex flex-col items-center justify-center text-center">
            <Unplug className="w-16 h-16 text-slate-700 mb-6" />
            <h2 className="text-2xl font-bold text-slate-400 mb-2">Awaiting Serial Signal</h2>
            <p className="text-slate-600 max-w-sm">Connect your SCT + Volt hardware via USB. Hub expects firmware v6.9+ protocol.</p>
          </div>
        )}

        {isConnecting && (
          <div className="bg-slate-900/50 border-2 border-dashed border-blue-900/30 rounded-3xl p-20 flex flex-col items-center justify-center text-center animate-pulse">
            <Loader2 className="w-16 h-16 text-blue-500 mb-6 animate-spin" />
            <h2 className="text-2xl font-bold text-blue-400 mb-2">Synchronizing Comms...</h2>
            <p className="text-slate-500 max-w-sm">Negotiating baud rate and pipeline parameters.</p>
          </div>
        )}

        {isHardwareConnected && viewMode === 'logs' ? (
          <SDLogViewer 
            logs={sdLogs} 
            isFetching={isFetchingSD}
            onClose={() => setViewMode('realtime')}
            onClear={() => setSdLogs([])}
            onStopFetching={stopFetchingManually}
            onClearHardware={() => handleSendCommand('CLEAR')} 
          />
        ) : isHardwareConnected && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="True RMS" value={current.voltage.toFixed(1)} unit="V" icon={<Activity className="text-blue-400" />} color="bg-blue-500" />
              <StatCard label="Phase Load" value={current.current.toFixed(3)} unit="A" icon={<Cpu className="text-emerald-400" />} color="bg-emerald-500" />
              <StatCard label="Active Power" value={current.activePower.toFixed(1)} unit="W" icon={<Zap className="text-amber-400" />} color="bg-amber-500" />
              <StatCard label="Net Energy" value={(current.energy * 1000).toFixed(2)} unit="Wh" icon={<BatteryCharging className="text-purple-400" />} color="bg-purple-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <VoltageChart data={data} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <TemperatureGrid temperatures={current.temperatures} />
                  <CalibrationPanel 
                    config={calib} 
                    onSave={(c) => { setCalib(c); flashStatus("Local Tunables Applied", "success"); }} 
                    onFetchLogs={handleFetchSDLogs}
                    onStartLog={() => handleSendCommand('START')}
                    onStopLog={() => handleSendCommand('STOP')}
                    onRecalibrate={() => handleSendCommand('C')}
                    isRecording={isRecording}
                    sdActive={current.sdStatus || false} 
                  />
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl">
                  <h3 className="text-slate-300 font-bold mb-6 flex items-center gap-3 uppercase tracking-tighter"><TrendingUp className="text-emerald-400" /> Metering Data</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <span className="text-slate-500 text-sm">Session Cost</span>
                      <span className="text-3xl font-black text-white font-mono tracking-tighter">${current.cost.toFixed(3)}</span>
                    </div>
                    <div className="h-px bg-slate-800" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Power Factor</span>
                        <div className={`text-lg font-black font-mono ${current.powerFactor > 0.9 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {current.powerFactor.toFixed(3)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Grid Hz</span>
                        <div className="text-white text-lg font-black font-mono">50.0 Hz</div>
                      </div>
                    </div>
                  </div>
                </div>

                <PowerTriangle active={current.activePower} reactive={current.reactivePower} apparent={current.apparentPower} />
                
                <div className="bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-3xl p-6">
                  <h4 className="text-blue-400 text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Brain className="w-4 h-4" /> Gemini Pro Diagnostics
                  </h4>
                  <button 
                    onClick={handleRunAnalysis} 
                    disabled={loadingAI} 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/40"
                  >
                    {loadingAI ? "Crunching Phasors..." : "Execute AI System Audit"}
                  </button>
                </div>
                
                <AIInsights analysis={aiResult} loading={loadingAI} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Serial Monitor */}
      {showMonitor && isHardwareConnected && (
        <SerialMonitor 
          logs={serialLogs} 
          onSendCommand={handleSendCommand}
          onClear={() => setSerialLogs([])}
          onClose={() => setShowMonitor(false)}
        />
      )}
      
      <footer className="max-w-7xl mx-auto mt-20 py-10 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-4 opacity-30 select-none">
        <p className="text-[10px] font-black uppercase tracking-[0.3em]">VoltMaster Industrial v6.9 • SDK v1.34</p>
        <div className="flex items-center gap-4">
           <ShieldCheck className="w-4 h-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Hardware Safety Layer Active</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
