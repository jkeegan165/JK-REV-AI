
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { MOCK_CAMPAIGNS } from '../constants';

const performanceData = [
  { name: 'Mon', engagement: 2.1, reach: 4500 },
  { name: 'Tue', engagement: 2.8, reach: 5200 },
  { name: 'Wed', engagement: 3.5, reach: 6100 },
  { name: 'Thu', engagement: 3.2, reach: 5800 },
  { name: 'Fri', engagement: 4.8, reach: 8900 },
  { name: 'Sat', engagement: 5.5, reach: 12000 },
  { name: 'Sun', engagement: 4.2, reach: 9500 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Avg Engagement', value: '4.2%', trend: '+12%', color: 'text-blue-500' },
          { label: 'Total Reach', value: '142.5K', trend: '+5%', color: 'text-purple-500' },
          { label: 'Conversions', value: '892', trend: '+18%', color: 'text-emerald-500' },
          { label: 'Ad Spend ROI', value: '4.8x', trend: '+2%', color: 'text-amber-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <div className="flex items-end justify-between mt-2">
              <h3 className={`text-3xl font-bold font-oswald ${stat.color}`}>{stat.value}</h3>
              <span className="text-emerald-500 text-xs font-bold">{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            🚀 Weekly Campaign Reach
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorReach" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#ef4444' }}
                />
                <Area type="monotone" dataKey="reach" stroke="#ef4444" fillOpacity={1} fill="url(#colorReach)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            🏆 Segment Performance
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Collectors', val: 85 },
                { name: 'Racers', val: 62 },
                { name: 'Restorers', val: 91 },
                { name: 'Casual', val: 45 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                />
                <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                  {[0, 1, 2, 3].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#ef4444' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Campaign List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-lg font-bold">Active Campaigns</h3>
          <button className="text-sm font-bold text-red-500 hover:text-red-400 transition-colors">
            VIEW ALL
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Campaign Name</th>
                <th className="px-6 py-4 text-left font-semibold">Status</th>
                <th className="px-6 py-4 text-left font-semibold">Engagement</th>
                <th className="px-6 py-4 text-left font-semibold">Reach</th>
                <th className="px-6 py-4 text-left font-semibold">Conversions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {MOCK_CAMPAIGNS.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4 font-medium text-slate-200">{c.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                      c.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 
                      c.status === 'Scheduled' ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{c.engagement}%</td>
                  <td className="px-6 py-4 text-slate-400">{c.reach.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-400">{c.conversions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
