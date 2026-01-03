
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  unit: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, unit, icon, trend, color }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg ${color} bg-opacity-20`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-medium flex items-center ${trend.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend.isUp ? '↑' : '↓'} {trend.value}%
          </span>
        )}
      </div>
      <div>
        <h3 className="text-slate-400 text-sm font-medium mb-1">{label}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white font-mono">{value}</span>
          <span className="text-slate-500 text-sm font-medium">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
