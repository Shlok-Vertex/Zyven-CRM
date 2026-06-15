import { useState } from 'react';
import { 
  Users, Briefcase, FileText, CheckSquare, Files, Calendar, 
  Bell, Settings, LayoutDashboard, ChevronLeft, ChevronRight, Sparkles 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  unacknowledgedAlerts: number;
  currentUser: { name: string; email: string; role: string } | null;
  onLogout: () => void;
}

export default function Sidebar({ 
  activeTab, 
  onNavigate,
  unacknowledgedAlerts,
  currentUser,
  onLogout
}: SidebarProps) {
  
  // Sidebar expand/collapse state
  const [isExpanded, setIsExpanded] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients Hub', icon: Users },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'tasks', label: 'Kanban Board', icon: CheckSquare },
    { id: 'files', label: 'File Vault', icon: Files },
    { id: 'calendar', label: 'Schedules', icon: Calendar },
    { id: 'notifications', label: 'Audit Log', icon: Bell, badgeCount: unacknowledgedAlerts },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div 
      className={`border-r border-white/5 bg-sage-slate h-screen flex flex-col justify-between transition-all duration-300 relative z-30 ${
        isExpanded ? 'w-64' : 'w-20'
      }`}
      id="root-sidebar"
    >
      <div>
        {/* Branding header bar */}
        <div className="flex items-center justify-between p-5 border-b border-white/5 h-20">
          {isExpanded ? (
            <div className="flex items-center gap-3 animate-fade-in" onClick={() => onNavigate('dashboard')}>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sage-dark to-sage-medium flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(97,135,100,0.4)] cursor-pointer">
                <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
              </div>
              <div className="flex flex-col select-none cursor-pointer">
                <span className="font-sans font-bold text-white text-base tracking-tight">Zyven<span className="text-sage-light font-normal">CRM</span></span>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => onNavigate('dashboard')}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sage-dark to-sage-medium flex items-center justify-center font-bold text-white mx-auto shadow-[0_0_15px_rgba(97,135,100,0.4)] cursor-pointer"
            >
              Z
            </div>
          )}

          {/* Collapse handle toggle */}
          {isExpanded && (
            <button 
              onClick={() => setIsExpanded(false)}
              className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-slate-400 hover:text-white transition-all hidden md:block cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="p-4 space-y-1 mt-4" id="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-left text-sm font-medium tracking-wide transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-sage-medium/20 border border-sage-medium/30 text-white' 
                    : 'text-slate-405 text-slate-400 hover:text-white hover:bg-white/[0.02] border border-transparent'
                }`}
                title={item.label}
              >
                <div className="shrink-0 relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-sage-light' : 'text-slate-400 group-hover:text-white'}`} />
                  {/* Badge dot alert count when sidebar is minimized */}
                  {!isExpanded && item.badgeCount && item.badgeCount > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 w-2 bg-rose-500 rounded-full h-2 border-2 border-sage-slate" />
                  ) : null}
                </div>

                {isExpanded && (
                  <span className="flex-1 font-sans">{item.label}</span>
                )}

                {/* Badge count full print */}
                {isExpanded && item.badgeCount && item.badgeCount > 0 ? (
                  <span className="text-[10px] font-mono leading-none font-bold bg-white/10 text-white border border-white/10 rounded-full px-2 py-0.5">
                    {item.badgeCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer credits logo */}
      <div className="p-4 border-t border-white/5 space-y-3">
        {!isExpanded ? (
          <button 
            onClick={() => setIsExpanded(true)}
            className="w-10 h-10 rounded-xl bg-white/5 text-slate-400 hover:text-white flex items-center justify-center mx-auto hover:bg-white/10 transition-all border border-white/5 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="p-4 rounded-2xl bg-gradient-to-br from-sage-dark/20 to-sage-slate/50 border border-sage-dark/45 text-[11px] leading-relaxed space-y-2.5 relative" id="sidebar-trial-info">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sage-light font-bold font-mono uppercase tracking-widest text-[10px]">
                <Sparkles className="w-3 h-3 text-sage-medium shrink-0" />
                <span>Active Core</span>
              </div>
              <button 
                onClick={onLogout}
                className="text-[10px] text-rose-450 text-rose-400 font-bold hover:text-rose-350 transition-colors cursor-pointer"
                title="Disconnect terminal session"
              >
                Log Out
              </button>
            </div>
            <div>
              <p className="text-white font-semibold truncate">
                {currentUser?.name || 'Alex Carter'}
              </p>
              <p className="text-[9.5px] text-slate-400 truncate mt-0.5">
                {currentUser?.role || 'Managing Partner'}
              </p>
            </div>
            <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div className="bg-sage-medium h-1.5 rounded-full" style={{ width: '75%' }} />
            </div>
            <p className="text-[10px] text-sage-light/60 font-mono">750 / 1000 Clients active</p>
          </div>
        )}
      </div>
    </div>
  );
}
