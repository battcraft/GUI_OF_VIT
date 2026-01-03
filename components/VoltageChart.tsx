
import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { ElectricalData } from '../types';

interface VoltageChartProps {
  data: ElectricalData[];
}

const VoltageChart: React.FC<VoltageChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[400px] bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
      <h3 className="text-slate-300 font-semibold mb-4 px-2">Waveform Analysis (RMS)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="timestamp" 
            hide={true} 
          />
          <YAxis 
            yAxisId="left"
            domain={['dataMin - 5', 'dataMax + 5']} 
            stroke="#94a3b8"
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val}V`}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            domain={['dataMin - 1', 'dataMax + 1']} 
            stroke="#94a3b8"
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val}A`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
            itemStyle={{ fontSize: '12px' }}
            labelStyle={{ display: 'none' }}
          />
          <Legend iconType="circle" />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="voltage" 
            stroke="#3b82f6" 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            name="Voltage (V)"
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="current" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            name="Current (A)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VoltageChart;
