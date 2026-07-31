import React, { useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import gsap from 'gsap';

export default function PredictionChart() {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chartRef.current) {
      gsap.fromTo(
        chartRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.2 }
      );
    }
  }, []);

  const combinedData = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 7 + i);
    return {
      date: d.toISOString().split('T')[0],
      sales: 0,
      type: i < 7 ? 'historical' : 'predicted'
    };
  });

  return (
    <div ref={chartRef} className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] lg:col-span-2">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-serif font-bold text-[#2c241b]">Demand Prediction</h2>
          <p className="text-sm text-[#6b5b4b]">Historical sales vs AI Forecast (Next 7 Days)</p>
        </div>
        <select className="bg-[#f4ebe1] border border-[#e6d5c3] text-[#2c241b] text-sm rounded-lg focus:ring-[#8b5a2b] focus:border-[#8b5a2b] block p-2.5 outline-none">
          <option>All Products</option>
        </select>
      </div>
      
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={combinedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5a2b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5a2b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6d5c3" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b5b4b', fontSize: 12 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b5b4b', fontSize: 12 }} dx={-10} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelStyle={{ color: '#6b5b4b', marginBottom: '4px' }}
            />
            <Area 
              type="monotone" 
              dataKey="sales" 
              stroke="#8b5a2b" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorSales)" 
              activeDot={{ r: 6, fill: '#8b5a2b', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
