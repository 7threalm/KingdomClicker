import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DataPoint {
  time: string;
  gold: number;
}

interface ResourceChartProps {
  data: DataPoint[];
}

export const ResourceChart: React.FC<ResourceChartProps> = ({ data }) => {
  return (
    <div className="h-32 w-full mt-4 bg-slate-900/50 rounded-lg border border-slate-800 p-2">
      <h4 className="text-xs uppercase text-slate-500 mb-2 font-bold tracking-wider px-2">Treasury History</h4>
      <ResponsiveContainer width="100%" height="80%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="time" hide />
          <YAxis hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', fontSize: '12px' }}
            itemStyle={{ color: '#fbbf24' }}
          />
          <Area 
            type="monotone" 
            dataKey="gold" 
            stroke="#f59e0b" 
            fillOpacity={1} 
            fill="url(#colorGold)" 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
