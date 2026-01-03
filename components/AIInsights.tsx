
import React from 'react';
import { AIAnalysisResult } from '../types';
import { Brain, AlertTriangle, Lightbulb, CheckCircle } from 'lucide-react';

interface AIInsightsProps {
  analysis: AIAnalysisResult | null;
  loading: boolean;
}

const AIInsights: React.FC<AIInsightsProps> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="bg-slate-900/50 border border-blue-500/30 rounded-2xl p-8 flex flex-col items-center justify-center animate-pulse">
        <Brain className="w-12 h-12 text-blue-400 mb-4 animate-bounce" />
        <p className="text-slate-300 font-medium">Gemini is analyzing power grid patterns...</p>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-6">
        <div className="relative w-20 h-20">
          <svg className="w-full h-full" viewBox="0 0 36 36">
            <path
              className="stroke-slate-800"
              strokeWidth="3"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`stroke-blue-500 transition-all duration-1000`}
              strokeWidth="3"
              strokeDasharray={`${analysis.efficiencyScore}, 100`}
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <text x="18" y="20.35" className="fill-white font-bold text-[8px] text-center" textAnchor="middle">
              {analysis.efficiencyScore}%
            </text>
          </svg>
          <p className="text-[10px] text-slate-500 text-center mt-1 uppercase tracking-tighter">Grid Health</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <Brain className="w-6 h-6 text-blue-400" />
        <h3 className="text-xl font-bold text-white">AI Diagnostics</h3>
      </div>

      <div className="space-y-6">
        <section>
          <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Executive Summary</h4>
          <p className="text-slate-200 leading-relaxed">{analysis.summary}</p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          <section>
            <h4 className="text-sm font-semibold text-rose-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Detected Anomalies
            </h4>
            <ul className="space-y-2">
              {analysis.anomalies.map((item, i) => (
                <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                  <span className="text-rose-500 mt-1.5 h-1 w-1 rounded-full bg-rose-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
              {analysis.anomalies.length === 0 && <li className="text-slate-500 text-sm">No critical anomalies detected.</li>}
            </ul>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" /> Optimizations
            </h4>
            <ul className="space-y-2">
              {analysis.recommendations.map((item, i) => (
                <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
