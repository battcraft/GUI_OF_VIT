
import React from 'react';

interface PowerTriangleProps {
  active: number;
  reactive: number;
  apparent: number;
}

const PowerTriangle: React.FC<PowerTriangleProps> = ({ active, reactive, apparent }) => {
  // Normalize scale for SVG (max side length 120)
  const max = Math.max(active, reactive, apparent, 1);
  const scale = 120 / max;
  
  const w = active * scale;
  const h = reactive * scale;
  
  // Angle for rotation of text label - clamp ratio between -1 and 1 to prevent NaN in acos
  const ratio = apparent > 0 ? Math.min(1, Math.max(-1, active / apparent)) : 1;
  const angleRad = Math.acos(ratio);
  const angleDeg = angleRad * 180 / Math.PI;

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
      <h3 className="text-slate-300 font-semibold mb-6 flex items-center gap-2">
        <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Phasor Power Triangle
      </h3>
      <div className="flex flex-col items-center">
        <svg width="200" height="160" viewBox="0 0 200 160" className="overflow-visible">
          {/* Axis labels */}
          <line x1="20" y1="140" x2="180" y2="140" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="20" y1="140" x2="20" y2="20" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          
          {/* The Triangle Fill */}
          <path 
            d={`M 20 140 L ${20 + w} 140 L ${20 + w} ${140 - h} Z`}
            fill="rgba(59, 130, 246, 0.1)"
            stroke="none"
          />
          
          {/* Active Power Vector (P) */}
          <line x1="20" y1="140" x2={20 + w} y2="140" stroke="#3b82f6" strokeWidth="3" />
          <text x={20 + w/2} y="155" textAnchor="middle" fill="#3b82f6" fontSize="10" fontWeight="bold">P: {active.toFixed(1)}W</text>
          
          {/* Reactive Power Vector (Q) */}
          <line x1={20 + w} y1="140" x2={20 + w} y2={140 - h} stroke="#f59e0b" strokeWidth="3" />
          <text x={25 + w} y={140 - h/2} textAnchor="start" fill="#f59e0b" fontSize="10" fontWeight="bold">Q: {reactive.toFixed(1)}VAR</text>
          
          {/* Apparent Power Vector (S) */}
          <line x1="20" y1="140" x2={20 + w} y2={140 - h} stroke="#10b981" strokeDasharray="4" strokeWidth="2" />
          <text 
            x={20 + w/2} 
            y={130 - h/2} 
            textAnchor="middle" 
            fill="#10b981" 
            fontSize="10" 
            fontWeight="bold" 
            transform={`rotate(${-angleDeg}, ${20+w/2}, ${140-h/2})`}
          >
            S: {apparent.toFixed(1)}VA
          </text>
        </svg>
        <div className="mt-6 grid grid-cols-2 gap-4 w-full text-xs">
          <div className="bg-slate-800/50 p-2 rounded border border-slate-700">
            <span className="text-slate-500 block mb-1 uppercase tracking-tighter">Phase Angle</span>
            <span className="text-white font-mono">{angleDeg.toFixed(1)}°</span>
          </div>
          <div className="bg-slate-800/50 p-2 rounded border border-slate-700">
            <span className="text-slate-500 block mb-1 uppercase tracking-tighter">Load Factor</span>
            <span className="text-emerald-400 font-mono">{(ratio * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PowerTriangle;
