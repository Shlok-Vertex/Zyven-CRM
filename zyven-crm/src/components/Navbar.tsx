import { useState } from 'react';
import { 
  Bell, Search, Menu, X, User, LogOut, Settings, 
  HelpCircle, ChevronDown, CheckCircle2, LayoutDashboard,
  Users, Briefcase, FileText, CheckSquare, Files, Calendar 
} from 'lucide-react';
import { Activity } from '../types';

interface NavbarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  notifications: Activity[];
  onClearNotification: (id: string) => void;
  currentUser: { name: string; email: string; role: string } | null;
  onLogout: () => void;
}

export default function Navbar({ 
  activeTab, 
  onNavigate,
  notifications,
  onClearNotification,
  currentUser,
  onLogout
}: NavbarProps) {
  
  // States
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Unread badge count
  const unreadAlerts = notifications.length;

  const handleNotifClick = (id: string) => {
    onClearNotification(id);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients Hub', icon: Users },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'tasks', label: 'Kanban Board', icon: CheckSquare },
    { id: 'files', label: 'File Vault', icon: Files },
    { id: 'calendar', label: 'Schedules', icon: Calendar },
    { id: 'notifications', label: 'Audit Log', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="h-20 border-b border-white/5 bg-black/20 backdrop-blur-md px-6 md:px-10 flex items-center justify-between relative z-40">
      
      {/* Current page title */}
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger button */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-xl border border-white/5 bg-white/5 text-slate-300 hover:text-white transition-all xl:hidden cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="hidden sm:block">
          <h1 className="text-xl font-bold font-sans text-white capitalize leading-none">
            {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('_', ' ')}
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">Welcome back, {currentUser?.name || "Representative"}</p>
        </div>
      </div>

      {/* Global simulated search */}
      <div className="relative w-80 max-w-xs md:max-w-md hidden md:block">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450 text-slate-400" />
        <input 
          type="text"
          placeholder="Search everything..."
          className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-11 pr-5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sage-light/50 transition-all font-sans"
        />
      </div>

      {/* Action triggers */}
      <div className="flex items-center gap-4">
        
        {/* Notification Bell with Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsProfileOpen(false);
            }}
            className="p-2.5 rounded-xl border border-white/5 hover:border-white/15 bg-white/5 text-slate-400 hover:text-white transition-all relative"
            id="notification-bell-trigger"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sage-medium rounded-full shadow-[0_0_8px_rgba(97,135,100,0.8)] animate-pulse" />
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-sage-dark/30 bg-sage-slate p-4 shadow-2xl relative z-50 text-xs animate-fade-in" id="navbar-notification-dropdown">
              <div className="absolute -top-32 -right-32 w-44 h-44 bg-sage-medium/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between pb-2.5 border-b border-white/5 mb-2.5 relative z-10">
                <span className="font-bold text-white font-sans">Active Log Alerts ({unreadAlerts})</span>
                <button 
                  onClick={() => {
                    onNavigate('notifications');
                    setIsNotifOpen(false);
                  }}
                  className="text-[10px] font-semibold text-sage-light hover:text-white transition-colors"
                >
                  Full Audit
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 relative z-10">
                {notifications.slice(0, 3).map((act) => (
                  <div 
                    key={act.id} 
                    onClick={() => {
                      handleNotifClick(act.id);
                      setIsNotifOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-sage-medium/35 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white truncate max-w-[150px]">{act.title}</span>
                      <span className="text-[9px] font-mono text-slate-500">{act.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">{act.description}</p>
                    <span className="text-[9.5px] text-sage-light font-mono block mt-1">Acknowledge ✓</span>
                  </div>
                ))}

                {unreadAlerts === 0 && (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-slate-550 opacity-40">
                    <CheckCircle2 className="w-8 h-8 mb-1.5 text-slate-500/30" />
                    <p className="text-[10px]">No unacknowledged system warning states</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>        {/* User profile dropdown links */}
        <div className="relative">
          <button 
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2.5 p-1.5 rounded-xl border border-white/5 bg-white/5 hover:border-white/12 cursor-pointer text-left transition-all relative"
            id="navbar-profile-dropdown-trigger"
          >
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" 
              alt={currentUser?.name || "Alex Carter"} 
              className="w-7 h-7 rounded-lg object-cover border border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="hidden md:block pr-1 font-sans">
              <span className="text-xs font-semibold text-white block truncate max-w-[100px]">{currentUser?.name || "Alex Carter"}</span>
              <span className="text-[9.5px] text-slate-450 text-slate-400 font-medium truncate max-w-[100px] block">{currentUser?.role || "Ops Lead"}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-sage-dark/30 bg-sage-slate p-2.5 shadow-2xl relative z-50 text-xs text-left animate-fade-in" id="navbar-profile-dropdown">
              <div className="absolute -top-32 -right-32 w-32 h-32 bg-sage-medium/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="p-2 border-b border-white/5 mb-2 relative z-10 font-sans">
                <span className="text-white font-bold block">{currentUser?.name || "Alex Carter"}</span>
                <span className="text-slate-400 text-[10px] block truncate">{currentUser?.role || "Managing Director"}</span>
              </div>

              <div className="space-y-0.5 relative z-10 font-sans">
                <button 
                  onClick={() => {
                    onNavigate('settings');
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 py-2 px-2.5 rounded-lg text-slate-350 hover:bg-white/5 hover:text-white font-medium"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Administrative Profile</span>
                </button>
                <button 
                  onClick={() => {
                    onNavigate('settings');
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 py-2 px-2.5 rounded-lg text-slate-350 hover:bg-white/5 hover:text-white font-medium"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>Platform Configurations</span>
                </button>
                <button 
                  onClick={() => {
                    onLogout();
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 py-2 px-2.5 rounded-lg border border-transparent hover:border-rose-500/10 text-rose-400 font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Safely Exit CRM</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE NAV DRAWER OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-50 bg-sage-slate/95 backdrop-blur-xl animate-fade-in xl:hidden">
          <nav className="p-6 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-4 py-3.5 px-5 rounded-xl text-left text-sm font-bold tracking-wide transition-all border ${
                    isActive 
                      ? 'bg-sage-medium/10 border-sage-medium/30 text-sage-light' 
                      : 'text-slate-405 text-slate-400 hover:text-white hover:bg-white/5 border-transparent'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick legal stats footnote */}
          <div className="absolute bottom-10 left-6 right-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-[11px] text-slate-500 text-center font-mono font-light">
            ZYVEN ENTERPRISE SaaS CLIENT PORTAL
          </div>
        </div>
      )}
    </header>
  );
}
