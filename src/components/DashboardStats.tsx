import React from 'react';
import type { Mobilizer } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { Users, Smartphone, Map, Activity, TrendingUp, Calendar, ArrowUpRight, MoreHorizontal } from 'lucide-react';

interface DashboardStatsProps {
  mobilizers: Mobilizer[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 text-white text-xs rounded-lg py-2 px-3 shadow-xl border border-slate-700">
        <p className="font-bold mb-1">{label || payload[0].name}</p>
        <p className="text-slate-300">
          {payload[0].value} Mobilisateurs
        </p>
      </div>
    );
  }
  return null;
};

const DashboardStats: React.FC<DashboardStatsProps> = ({ mobilizers }) => {
  const total = mobilizers.length;
  const activeAccounts = mobilizers.filter(m => m.hasMobileAccount).length;
  const activeStatus = mobilizers.filter(m => m.status === 'ACTIF').length;
  
  const provinceCounts = mobilizers.reduce((acc, curr) => {
    acc[curr.province] = (acc[curr.province] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const provinceData = Object.entries(provinceCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const zoneData = Object.values(mobilizers.reduce((acc, curr) => {
    if (!acc[curr.healthZone]) acc[curr.healthZone] = { name: curr.healthZone, count: 0 };
    acc[curr.healthZone].count += 1;
    return acc;
  }, {} as Record<string, { name: string; count: number }>))
  .sort((a, b) => b.count - a.count)
  .slice(0, 7);

  const statusData = [
    { name: 'Actif', value: mobilizers.filter(m => m.status === 'ACTIF').length, color: '#10b981' },
    { name: 'Inactif', value: mobilizers.filter(m => m.status === 'INACTIF').length, color: '#94a3b8' },
    { name: 'Suspendu', value: mobilizers.filter(m => m.status === 'SUSPENDU').length, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const recentActivity = [...mobilizers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const getProgress = (count: number) => Math.min(100, Math.round((count / 20) * 100));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Vue d'ensemble</h2>
          <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm">
            <Calendar size={14} />
            {today.charAt(0).toUpperCase() + today.slice(1)}
          </p>
        </div>
        <div className="flex gap-2">
            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 flex items-center gap-1 shadow-sm">
                <Activity size={12} /> Système en ligne
            </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 rounded-xl shadow-inner"><Users size={24} /></div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Mobilisateurs</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{total}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 rounded-xl shadow-inner"><Activity size={24} /></div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Comptes Actifs</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{activeStatus}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 text-purple-600 rounded-xl shadow-inner"><Smartphone size={24} /></div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Mobile Money</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{activeAccounts}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 text-orange-600 rounded-xl shadow-inner"><Map size={24} /></div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Provinces Couvertes</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{provinceData.length}<span className="text-base text-slate-400 font-normal">/26</span></h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">Densité par Zone de Santé</h3>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={zoneData} barSize={32}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
                            <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                 <h3 className="text-lg font-bold text-slate-800 mb-4">État des Troupes</h3>
                 <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                 </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[400px]">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Activité Récente</h3>
                <div className="flex-1 overflow-y-auto pr-2 relative custom-scrollbar">
                    <div className="space-y-6">
                        {recentActivity.map((m) => (
                            <div key={m.id} className="relative pl-4 border-l-2 border-slate-100">
                                <p className="text-sm text-slate-800"><span className="font-semibold">{m.firstName} {m.lastName}</span> ajouté.</p>
                                <span className="text-xs text-slate-400">{new Date(m.createdAt).toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;