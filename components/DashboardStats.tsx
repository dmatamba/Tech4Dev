import React from 'react';
import { Mobilizer } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area 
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
  
  // Data processing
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
  .slice(0, 7); // Top 7

  const statusData = [
    { name: 'Actif', value: mobilizers.filter(m => m.status === 'ACTIF').length, color: '#10b981' },
    { name: 'Inactif', value: mobilizers.filter(m => m.status === 'INACTIF').length, color: '#94a3b8' },
    { name: 'Suspendu', value: mobilizers.filter(m => m.status === 'SUSPENDU').length, color: '#ef4444' }
  ].filter(d => d.value > 0);

  // Recent Activity Timeline
  const recentActivity = [...mobilizers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Calculate generic progress (mock target of 20 per province for visual demo)
  const getProgress = (count: number) => Math.min(100, Math.round((count / 20) * 100));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Section */}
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
                <Activity size={12} />
                Système en ligne
            </span>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(6,81,237,0.1)] border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users size={100} className="text-blue-600" />
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 rounded-xl shadow-inner">
              <Users size={24} />
            </div>
            <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
              +12% <ArrowUpRight size={12} className="ml-1" />
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Mobilisateurs</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{total}</h3>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(16,185,129,0.1)] border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
           <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity size={100} className="text-emerald-600" />
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 rounded-xl shadow-inner">
              <Activity size={24} />
            </div>
             <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
              +5% <ArrowUpRight size={12} className="ml-1" />
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Comptes Actifs</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{activeStatus}</h3>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(139,92,246,0.1)] border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
           <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Smartphone size={100} className="text-purple-600" />
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 text-purple-600 rounded-xl shadow-inner">
              <Smartphone size={24} />
            </div>
             <span className="flex items-center text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-full border border-slate-100">
              Stable
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Mobile Money</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{activeAccounts}</h3>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(249,115,22,0.1)] border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
           <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Map size={100} className="text-orange-600" />
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 text-orange-600 rounded-xl shadow-inner">
              <Map size={24} />
            </div>
            <button className="text-slate-400 hover:text-slate-600">
                <MoreHorizontal size={20} />
            </button>
          </div>
          <p className="text-slate-500 text-sm font-medium">Provinces Couvertes</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-1">{provinceData.length}<span className="text-base text-slate-400 font-normal">/26</span></h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Main Chart */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* Main Bar Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">Densité par Zone de Santé</h3>
                    <div className="flex gap-2">
                        <button className="text-xs font-medium px-3 py-1 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors">Export</button>
                    </div>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={zoneData} barSize={32}>
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.6}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#64748b', fontSize: 12}} 
                                dy={10}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#64748b', fontSize: 12}} 
                            />
                            <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
                            <Bar 
                                dataKey="count" 
                                fill="url(#colorGradient)" 
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Coverage Progress Bars */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <TrendingUp className="text-blue-500" size={20} />
                    Top Couverture Provinciale
                </h3>
                <div className="space-y-5">
                    {provinceData.slice(0, 5).map((p, idx) => (
                        <div key={p.name}>
                            <div className="flex justify-between text-sm mb-1.5">
                                <span className="font-semibold text-slate-700">{p.name}</span>
                                <span className="text-slate-500">{p.value} agents</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                <div 
                                    className="h-2.5 rounded-full transition-all duration-1000 shadow-sm" 
                                    style={{ 
                                        width: `${getProgress(p.value)}%`,
                                        backgroundColor: COLORS[idx % COLORS.length]
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Right Column - Secondary Info */}
        <div className="space-y-6">
            
            {/* Status Pie Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                 <h3 className="text-lg font-bold text-slate-800 mb-4">État des Troupes</h3>
                 <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="flex justify-center gap-4 text-xs mt-2">
                    {statusData.map(d => (
                        <div key={d.name} className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: d.color}}></span>
                            <span className="text-slate-600">{d.name}</span>
                        </div>
                    ))}
                 </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[400px]">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Activité Récente</h3>
                <div className="flex-1 overflow-y-auto pr-2 relative custom-scrollbar">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-100"></div>
                    <div className="space-y-6">
                        {recentActivity.map((m, idx) => (
                            <div key={m.id} className="relative pl-10 group">
                                <div className={`absolute left-0 top-1 w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-[10px] font-bold z-10 transition-transform group-hover:scale-110 
                                    ${m.gender === 'F' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {m.firstName.charAt(0)}{m.lastName.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm text-slate-800">
                                        <span className="font-semibold group-hover:text-blue-600 transition-colors">{m.firstName} {m.lastName}</span> a été ajouté(e).
                                    </p>
                                    <div className="flex flex-wrap gap-2 mt-1.5">
                                        <span className="text-xs px-2 py-0.5 bg-slate-50 text-slate-500 rounded border border-slate-200">
                                            {m.healthZone}
                                        </span>
                                        <span className="text-xs text-slate-400 flex items-center">
                                            {new Date(m.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        {recentActivity.length === 0 && (
                             <div className="text-center py-8 text-slate-400 text-sm">
                                Aucune activité récente à afficher.
                             </div>
                        )}
                    </div>
                </div>
                <button className="w-full mt-4 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-200 hover:border-blue-300">
                    Voir tout l'historique
                </button>
            </div>

        </div>
      </div>
    </div>
  );
};

export default DashboardStats;