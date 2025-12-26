
import React from 'react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#06b6d4', '#6366f1', '#d946ef', '#f43f5e', '#fbbf24', '#10b981'];

interface CircularChartProps {
  data: { name: string; value: number }[];
  color?: string;
  animate?: boolean;
}

export const CompactMetricDonut: React.FC<CircularChartProps> = ({ data, color = '#06b6d4', animate = true }) => (
  <div className="h-[140px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={35}
          outerRadius={50}
          paddingAngle={4}
          dataKey="value"
          stroke="none"
          isAnimationActive={animate}
        >
          <Cell fill={color} />
          <Cell fill="rgba(255,255,255,0.05)" />
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', fontSize: '10px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export const CircularEngagementChart: React.FC<CircularChartProps> = ({ data, animate = true }) => (
  <div className="h-[300px] w-full flex flex-col items-center">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={5}
          dataKey="value"
          stroke="none"
          isAnimationActive={animate}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff' }}
        />
        <Legend verticalAlign="bottom" height={36} iconType="circle"/>
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export const DemographicDonutChart: React.FC<CircularChartProps> = ({ data, animate = true }) => (
  <div className="h-[350px] w-full flex flex-col items-center">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={110}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
          stroke="none"
          isAnimationActive={animate}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155' }}
        />
        <Legend layout="vertical" align="right" verticalAlign="middle" />
      </PieChart>
    </ResponsiveContainer>
  </div>
);
