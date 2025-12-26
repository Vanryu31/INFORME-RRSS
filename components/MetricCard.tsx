
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, change, icon, color }) => {
  const isPositive = change !== undefined && change > 0;
  
  return (
    <div className="glass-card p-6 rounded-3xl relative overflow-hidden group hover:border-cyan-500/50 transition-all duration-300">
      <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-5 blur-3xl -mr-8 -mt-8 rounded-full group-hover:opacity-20 transition-opacity`}></div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">{label}</span>
        <div className={`${color} p-2 rounded-xl text-white shadow-lg`}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline space-x-2">
        <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
        {change !== undefined && (
          <div className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${isPositive ? 'bg-cyan-500/10 text-cyan-400' : 'bg-rose-500/10 text-rose-400'}`}>
            {isPositive ? '▲' : '▼'} {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="mt-4 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${color.replace('bg-', 'bg-')} w-2/3 animate-pulse`}></div>
      </div>
    </div>
  );
};

export default MetricCard;
