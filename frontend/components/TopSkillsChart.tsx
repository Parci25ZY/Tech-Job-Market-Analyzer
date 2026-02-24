'use client';

import { useEffect, useState } from 'react';
import { 
  ComposedChart, 
  Bar, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface SkillData {
  skill: string;
  demand_count: number;
  average_salary: number;
}

export default function TopSkillsChart() {
  const [data, setData] = useState<SkillData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/stats/top-skills/')
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching top skills:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="bg-[#131316] border border-[#1F1F22] p-8 rounded-sm h-[400px] flex flex-col justify-center items-center gap-4">
        <div className="w-12 h-12 border-2 border-[#00FFB2] border-t-transparent rounded-full animate-spin"></div>
        <p className="font-mono text-[10px] text-[#00FFB2] uppercase tracking-widest animate-pulse">
          Retrieving_MultiMetric_Data...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#131316] border border-[#1F1F22] p-8 rounded-sm shadow-2xl relative overflow-hidden group">
      {/* Aesthetic Accents */}
      <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-[#2A2A2E] select-none">
        SKILL_CORRELATION_V2.1
      </div>
      <div className="absolute left-0 top-0 w-1 h-full bg-[#1F1F22] group-hover:bg-[#00FFB2] transition-colors duration-500"></div>

      <div className="mb-10">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-4 h-[2px] bg-[#00FFB2]"></div>
          <h3 className="text-xl font-black uppercase tracking-tighter text-[#E0E0E6]">
            Demand <span className="text-[#00FFB2]">&</span> Salary <span className="text-[#eab308]">Index</span>
          </h3>
        </div>
        <p className="font-mono text-[10px] text-[#63636E] uppercase tracking-widest">
          Cross-metric Analysis: Volume vs Monetary Value
        </p>
      </div>

      <div className="w-full h-96 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: -10, left: -20, bottom: 0 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="#1F1F22" 
            />
            <XAxis 
              dataKey="skill" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#63636E', fontSize: 10, fontWeight: 700 }}
              tickFormatter={(value) => value.toUpperCase()}
              dy={10}
            />
            {/* Left Axis: Demand */}
            <YAxis 
              yAxisId="left"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#00FFB2', fontSize: 10 }}
            />
            {/* Right Axis: Salary */}
            <YAxis 
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#eab308', fontSize: 10 }}
              tickFormatter={(value) => `$${(value / 1000)}k`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#0A0A0B] border border-[#1F1F22] p-3 shadow-2xl">
                      <p className="text-[#E0E0E6] font-bold text-xs mb-2 uppercase border-b border-[#1F1F22] pb-1 tracking-wider">
                        {label}
                      </p>
                      <div className="space-y-1.5 font-mono">
                        <div className="flex justify-between items-center gap-8">
                          <span className="text-white text-[10px] uppercase tracking-tighter">Job Count:</span>
                          <span className="text-[#00FFB2] text-[11px] font-black">{payload[0].value}</span>
                        </div>
                        {payload[1] && (
                          <div className="flex justify-between items-center gap-8">
                            <span className="text-white text-[10px] uppercase tracking-tighter">Avg Salary:</span>
                            <span className="text-[#eab308] text-[11px] font-black">
                              ${payload[1].value.toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            
            <Bar 
              yAxisId="left"
              dataKey="demand_count" 
              radius={[2, 2, 0, 0]}
              barSize={40}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={index === 0 ? '#00FFB2' : '#1F1F22'}
                  className="hover:fill-[#00FFB2] transition-all duration-300 cursor-crosshair"
                />
              ))}
            </Bar>

            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="average_salary" 
              stroke="#eab308" 
              strokeWidth={3}
              dot={{ fill: '#eab308', strokeWidth: 2, r: 4, stroke: '#0A0A0B' }}
              activeDot={{ r: 6, stroke: '#eab308', strokeWidth: 2, fill: '#0A0A0B' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 pt-6 border-t border-[#1F1F22] flex justify-between items-center">
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#00FFB2]"></div>
            <span className="font-mono text-[9px] text-[#63636E] uppercase font-bold">Volume_Demand</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-[2px] bg-[#eab308]"></div>
            <span className="font-mono text-[9px] text-[#eab308] uppercase font-bold">Avg_Salary_Trend</span>
          </div>
        </div>
        <div className="font-mono text-[9px] text-[#44444E] uppercase">
          Metric_Correlation_Enabled
        </div>
      </div>
    </div>
  );
}
