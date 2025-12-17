import React from 'react';
import { LayoutDashboard, Users, UserPlus, Sparkles, Settings, LogOut } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setCurrentView, onLogout, children }) => {
  const navItems = [
    { view: AppView.DASHBOARD, label: "Tableau de Bord", icon: <LayoutDashboard size={20} /> },
    { view: AppView.LIST, label: "Base de Données", icon: <Users size={20} /> },
    { view: AppView.ADD, label: "Nouveau Mobilisateur", icon: <UserPlus size={20} /> },
    { view: AppView.AI_INSIGHTS, label: "Analyses IA", icon: <Sparkles size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-white flex-shrink-0 hidden md:flex flex-col shadow-2xl relative overflow-hidden">
        {/* Subtle texture/gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-800/50 to-slate-900 pointer-events-none"></div>
        
        <div className="p-6 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
                <span className="font-bold text-lg text-white">M</span>
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight">MobiSocial</h1>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">Admin Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 relative z-10 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Principal</p>
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setCurrentView(item.view)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                currentView === item.view
                  ? 'bg-blue-600/10 text-blue-400 shadow-none'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              {currentView === item.view && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full"></div>
              )}
              <span className={`transition-colors ${currentView === item.view ? 'text-blue-400' : 'group-hover:text-white'}`}>
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
          
          <div className="pt-6 mt-6 border-t border-slate-800">
             <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Système</p>
             <button
              onClick={() => setCurrentView(AppView.SETTINGS)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                currentView === AppView.SETTINGS
                  ? 'bg-blue-600/10 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              {currentView === AppView.SETTINGS && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full"></div>
              )}
              <Settings size={20} />
              <span className="font-medium text-sm">Paramètres</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800 relative z-10 bg-slate-900/50 backdrop-blur-sm">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-900/20 hover:text-red-400 transition-colors duration-200 group mb-4"
            >
              <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
              <span className="font-medium text-sm">Déconnexion</span>
            </button>

          <div className="flex items-center gap-3 px-2 pt-2 border-t border-slate-800/50">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-xs font-bold shadow-lg">
              AD
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">Admin Santé</p>
              <p className="text-xs text-slate-500 truncate">admin@minisante.cd</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header (visible only on small screens) */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-50 p-4 flex justify-between items-center shadow-lg">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">M</div>
            <span className="font-bold">MobiSocial</span>
         </div>
         <div className="flex gap-4">
             <button onClick={onLogout} className="text-slate-300 hover:text-white">
                <LogOut size={20} />
             </button>
             <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="p-2 bg-slate-800 rounded-lg">
                <LayoutDashboard size={20} />
             </button>
         </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 md:p-8 pt-20 md:pt-8 scroll-smooth">
        {children}
      </main>
    </div>
  );
};

export default Layout;