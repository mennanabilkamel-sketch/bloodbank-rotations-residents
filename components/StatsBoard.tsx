import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Resident, Campaign } from '../types';
import { BarChart3, TrendingUp } from 'lucide-react';

interface StatsBoardProps {
  residents: Resident[];
  campaigns: Campaign[];
}

export const StatsBoard: React.FC<StatsBoardProps> = ({ residents, campaigns }) => {
  const data = residents.map(resident => {
    const count = campaigns.filter(c => c.assignedResidentId === resident.id).length;
    return {
      name: resident.name,
      count: count,
    };
  });

  const totalCampaigns = campaigns.length;
  const sortedByWorkload = [...data].sort((a, b) => b.count - a.count);
  const busiest = sortedByWorkload[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Resident Workload Distribution
        </h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="count" fill="#e11d48" radius={[4, 4, 0, 0]}>
                 {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.count > 4 ? '#be123c' : '#e11d48'} />
                 ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Quick Stats
        </h3>
        
        <div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-500 mb-1">Total Campaigns</p>
            <p className="text-3xl font-bold text-slate-900">{totalCampaigns}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-500 mb-1">Residents in Rotation</p>
            <p className="text-3xl font-bold text-slate-900">{residents.length}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border-l-4 border-primary">
            <p className="text-sm text-slate-500 mb-1">Most Assigned</p>
            {busiest ? (
              <div>
                <p className="text-xl font-bold text-slate-900">{busiest.name}</p>
                <p className="text-sm text-slate-600">{busiest.count} campaigns</p>
              </div>
            ) : (
              <p className="text-slate-400">N/A</p>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Detailed Workload Ledger</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-sm">
                <th className="pb-3 pl-2">Rank</th>
                <th className="pb-3">Resident Name</th>
                <th className="pb-3 text-right pr-4">Total Campaigns</th>
                <th className="pb-3 text-right pr-2">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedByWorkload.map((r, i) => (
                <tr key={r.name} className="hover:bg-slate-50">
                   <td className="py-3 pl-2 text-slate-400 font-mono text-sm">#{i + 1}</td>
                   <td className="py-3 font-medium text-slate-800">{r.name}</td>
                   <td className="py-3 text-right pr-4 text-slate-700">{r.count}</td>
                   <td className="py-3 text-right pr-2 text-slate-500 text-sm">
                     {totalCampaigns > 0 ? Math.round((r.count / totalCampaigns) * 100) : 0}%
                   </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};