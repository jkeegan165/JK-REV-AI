
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  aiProgress?: { current: number; total: number };
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, aiProgress }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'showroom', label: 'Showroom', icon: '🏎️' },
    { id: 'insights', label: 'Customer Insights', icon: '🔍' },
    { id: 'emails', label: 'Email Campaigns', icon: '📧' },
    { id: 'creative', label: 'AI Creative Suite', icon: '🎨' },
    { id: 'deployment', label: 'Deployment Hub', icon: '🚀' },
  ];

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="relative w-10 h-10 flex items-center justify-center">
              {/* Burnout Smoke Effect SVG */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full fill-red-600/30 animate-pulse">
                <circle cx="20" cy="70" r="10" />
                <circle cx="35" cy="75" r="8" />
                <circle cx="15" cy="80" r="12" />
              </svg>
              {/* Muscle Car Burnout SVG */}
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-red-600 relative z-10 drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
                {/* Visual Smoke Elements */}
                <path d="M2 18c-1 0-1.5.5-1.5 1s.5 1 1.5 1 1.5-.5 1.5-1-.5-1-1.5-1z" className="animate-bounce opacity-60" />
                <path d="M4 19c-.5 0-.8.3-.8.7s.3.7.8.7.8-.3.8-.7-.3-.7-.8-.7z" className="animate-ping opacity-40" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-red-600 font-oswald tracking-wider">
              JK-REV-AI
            </h1>
          </div>
          <p className="text-xs text-slate-400 uppercase tracking-widest pl-1">Vintage AUTO Marketing</p>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${
                activeTab === tab.id
                  ? 'bg-red-600/10 text-red-500 border border-red-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        {aiProgress && aiProgress.current < aiProgress.total && (
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest animate-pulse">AI Asset Engine</span>
              <span className="text-[10px] font-bold text-slate-500">{aiProgress.current}/{aiProgress.total}</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-indigo-500 h-full transition-all duration-1000 ease-out"
                style={{ width: `${(aiProgress.current / aiProgress.total) * 100}%` }}
              ></div>
            </div>
            <p className="text-[9px] text-slate-500 mt-2 italic">Generating high-res hard copies...</p>
          </div>
        )}

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-lg p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-xs">
              AD
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">Admin User</p>
              <p className="text-xs text-slate-500 truncate">Pro Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-100 capitalize">
            {activeTab.replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-bold border border-green-500/20">
              ● API ACTIVE
            </span>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
