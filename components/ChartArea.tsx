'use client';

import { ParsedHeartRateEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, parseISO } from 'date-fns';
import { nl } from 'date-fns/locale';
import { useMemo } from 'react';

interface ChartAreaProps {
  records: ParsedHeartRateEntry[];
}

export default function ChartArea({ records }: ChartAreaProps) {
  const chartData = useMemo(() => {
    // We downsample or show everything depending on size, but recharts can handle a few thousand.
    // Let's create an hourly average for the bar chart.
    const hourlyData: Record<string, { sum: number; count: number }> = {};
    
    records.forEach(r => {
      try {
        const d = new Date(r.timestamp);
        const hourKey = format(d, 'HH:00');
        if (!hourlyData[hourKey]) {
          hourlyData[hourKey] = { sum: 0, count: 0 };
        }
        hourlyData[hourKey].sum += r.bpm;
        hourlyData[hourKey].count += 1;
      } catch (e) {
        // invalid date
      }
    });

    const barData = Object.keys(hourlyData).sort().map(k => ({
      hour: k,
      bpm: Math.round(hourlyData[k].sum / hourlyData[k].count)
    }));

    return { raw: records, bar: barData };
  }, [records]);

  return (
    <div className="space-y-8">
      {/* Lijn Grafiek */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-96">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Hartslag Verloop (Lijngrafiek)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData.raw} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="timestamp" 
              type="number"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(unixTime) => format(unixTime, 'HH:mm')}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
              minTickGap={50}
            />
            <YAxis 
              domain={['dataMin - 10', 'dataMax + 10']}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              labelFormatter={(label) => format(label, 'dd MMM yyyy HH:mm:ss', { locale: nl })}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Line 
              type="monotone" 
              dataKey="bpm" 
              stroke="#0d9488" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#0f766e' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Grafiek Gemiddelde per uur */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-96">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Gemiddelde Hartslag per Uur</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData.bar} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis 
              dataKey="hour" 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              cursor={{ fill: '#f3f4f6' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="bpm" fill="#38bdf8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}