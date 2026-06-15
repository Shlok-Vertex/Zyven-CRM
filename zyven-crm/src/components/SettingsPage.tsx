import React, { useState, useEffect } from 'react';
import { 
  User, Check, Shield, Bell, Palette, Globe, 
  KeyRound, HelpCircle, Save, Info, Copy, Lock, ShieldAlert 
} from 'lucide-react';

interface SettingsPageProps {
  currentAccent: string;
  onAccentChange: (accent: string) => void;
  currentUser: { name: string; email: string; role: string } | null;
  onUpdateUser: (updatedUser: { name: string; email: string; role: string }) => void;
}

export default function SettingsPage({ 
  currentAccent, 
  onAccentChange,
  currentUser,
  onUpdateUser
}: SettingsPageProps) {
  
  // States
  const [profile, setProfile] = useState({
    name: '',
    role: '',
    email: '',
    phone: '+1 (555) 700-1200'
  });

  const [toggles, setToggles] = useState({
    emailAlerts: true,
    invoiceClears: true,
    automaticBackups: false,
    mfaEnabled: true
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Sync state when currentUser is loaded or updated
  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name,
        role: currentUser.role,
        email: currentUser.email,
        phone: localStorage.getItem(`zyven_phone_${currentUser.email}`) || '+1 (555) 700-1200'
      });
    }
  }, [currentUser]);

  const isUserAdmin = currentUser?.role.toLowerCase().includes('admin') || 
                      currentUser?.email.toLowerCase() === 'alex.carter@zyven.io' || 
                      currentUser?.email.toLowerCase().includes('admin');

  const themeAccents = [
    { id: 'sage-light', name: 'Sage Blossom', color: 'bg-[#9CB080] shadow-[0_0_12px_rgba(156,176,128,0.5)]', desc: 'Elegant light sage touch (#9CB080)' },
    { id: 'sage-medium', name: 'Muted Pine', color: 'bg-[#618764] shadow-[0_0_12px_rgba(97,135,100,0.5)]', desc: 'Medium organic tone (#618764)' },
    { id: 'sage-dark', name: 'Deep Forest', color: 'bg-[#2B5748] shadow-[0_0_12px_rgba(43,87,72,0.5)]', desc: 'Deep classic forest green (#2B5748)' },
    { id: 'sage-slate', name: 'Nordic Slate', color: 'bg-[#273338] shadow-[0_0_12px_rgba(39,51,56,0.5)]', desc: 'Dark teal charcoal slate (#273338)' }
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser && onUpdateUser) {
      onUpdateUser({
        name: profile.name,
        role: profile.role,
        email: profile.email
      });
      localStorage.setItem(`zyven_phone_${profile.email}`, profile.phone);
    }
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handleCopyApi = () => {
    if (!isUserAdmin) return;
    navigator.clipboard.writeText('sk_zyven_live_7294x0201bc9481ad6f32e');
    alert('Mock live API token copied to clipboard safely!');
  };

  return (
    <div className="space-y-6 relative">
      
      {/* Dynamic Toast alert */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-sage-medium/30 bg-sage-slate p-4 shadow-2xl flex items-center gap-3 animate-fade-in">
          <div className="p-1.5 bg-sage-medium/10 text-sage-light rounded-lg">
            <Check className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-white">Parameters Saved</p>
            <p className="text-slate-400 mt-0.5">Your profile and settings have been updated in real-time.</p>
          </div>
        </div>
      )}

      {/* Title */}
      <div>
        <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-sage-light to-sage-medium bg-clip-text text-transparent">
          Settings Console
        </h2>
        <p className="text-sm text-slate-400">
          Reconfigure representative details, adjust alert metrics, and customize visual system theme colors.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* Core Profile Edit Card */}
        <div className="rounded-2xl border border-sage-dark/30 bg-sage-slate/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <User className="w-5 h-5 text-sage-medium" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Representative Profile</h3>
            </div>
            
            {isUserAdmin ? (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-sage-medium/10 text-sage-light border border-sage-medium/20">
                <Shield className="w-3 h-3 text-sage-medium" />
                Admin Active
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-white/5 text-slate-400 border border-white/10">
                <Lock className="w-3 h-3 text-slate-500" />
                Specialist Partner Mode
              </span>
            )}
          </div>

          {!isUserAdmin && (
            <div className="p-3 bg-sage-medium/5 border border-sage-medium/15 text-sage-light text-[11px] rounded-xl flex items-start gap-2.5 leading-relaxed font-sans">
              <Info className="w-4 h-4 text-sage-light shrink-0 mt-0.5" />
              <span>
                <strong>Authority Notice:</strong> System role tiering and access keys are locked to prevent configuration drift. Contact corporate administrator ALEX CARTER is order to elevate security clearance.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
            <div className="space-y-1">
              <label className="text-slate-400 font-medium">Full Representative Name</label>
              <input 
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-[#172220] border border-white/10 rounded-xl py-2.5 px-3 focus:outline-none focus:border-sage-medium text-white font-medium transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-medium flex items-center gap-1.5">
                Designated Role / Title
                {!isUserAdmin && <Lock className="w-3 h-3 text-slate-500" title="Locked" />}
              </label>
              <input 
                type="text"
                required
                readOnly={!isUserAdmin}
                value={profile.role}
                onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                disabled={!isUserAdmin}
                className={`w-full border rounded-xl py-2.5 px-3 focus:outline-none focus:border-sage-medium text-white font-medium transition-all ${
                  isUserAdmin ? 'bg-[#172220] border-white/10' : 'bg-black/10 border-white/5 text-slate-450 cursor-not-allowed opacity-85'
                }`}
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-medium flex items-center gap-1.5">
                Secure Business Email
                {!isUserAdmin && <Lock className="w-3 h-3 text-slate-500" title="Locked" />}
              </label>
              <input 
                type="email"
                required
                readOnly={!isUserAdmin}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                disabled={!isUserAdmin}
                className={`w-full border rounded-xl py-2.5 px-3 focus:outline-none focus:border-sage-medium text-white font-medium transition-all ${
                  isUserAdmin ? 'bg-[#172220] border-white/10' : 'bg-black/10 border-white/5 text-slate-450 cursor-not-allowed opacity-85'
                }`}
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-medium font-sans">Direct Telephone Protocol</label>
              <input 
                type="text"
                required
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full bg-[#172220] border border-white/10 rounded-xl py-2.5 px-3 focus:outline-none focus:border-sage-medium text-white font-medium transition-all"
              />
            </div>
          </div>
        </div>

        {/* Dynamic theme accent selections */}
        <div className="rounded-2xl border border-sage-dark/30 bg-sage-slate/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
            <Palette className="w-5 h-5 text-sage-medium" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Visual Brand Customizer</h3>
          </div>
          <p className="text-xs text-slate-400">Configure visual CSS border accents and glow-shadow parameters instantly.</p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {themeAccents.map((acc) => (
              <div 
                key={acc.id}
                onClick={() => onAccentChange(acc.id)}
                className={`p-4 rounded-xl border cursor-pointer backdrop-blur-md transition-all duration-300 relative ${
                  currentAccent === acc.id 
                    ? 'bg-sage-medium/10 border-sage-medium/50 text-sage-light' 
                    : 'bg-white/5 border-white/5 text-slate-400 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-white font-sans">{acc.name}</span>
                  <div className={`w-3.5 h-3.5 rounded-full ${acc.color}`} />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">{acc.desc}</p>
                
                {currentAccent === acc.id && (
                  <div className="absolute top-2.5 right-2 flex items-center justify-center bg-sage-medium text-slate-950 rounded-full w-4 h-4 text-[9px] font-bold">✓</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Alerts Preference Card */}
        <div className="rounded-2xl border border-sage-dark/30 bg-sage-slate/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
            <Bell className="w-5 h-5 text-sage-medium" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Operations Alerts & Alarms</h3>
          </div>

          <div className="space-y-3.5 text-xs">
            {/* Email reports trigger */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="font-semibold text-white block">Continuous Email Summaries</span>
                <span className="text-slate-400 text-[11px]">Receive monthly client and invoice ledger reviews automatically.</span>
              </div>
              <input 
                type="checkbox" 
                checked={toggles.emailAlerts}
                onChange={() => setToggles({ ...toggles, emailAlerts: !toggles.emailAlerts })}
                className="w-4 h-4 rounded text-sage-medium bg-white/5 border-white/10 focus:ring-sage-light"
              />
            </div>

            {/* Invoices clear trigger */}
            <div className="flex items-center justify-between border-t border-white/5 pt-3">
              <div className="space-y-0.5">
                <span className="font-semibold text-white block">Immediate Invoice Clearing Warning</span>
                <span className="text-slate-400 text-[11px]">Triggers automatic SMS alerts when clients execute invoice clearing.</span>
              </div>
              <input 
                type="checkbox" 
                checked={toggles.invoiceClears}
                onChange={() => setToggles({ ...toggles, invoiceClears: !toggles.invoiceClears })}
                className="w-4 h-4 rounded text-sage-medium bg-white/5 border-white/10 focus:ring-sage-light font-sans"
              />
            </div>

            {/* Backups trigger */}
            <div className="flex items-center justify-between border-t border-white/5 pt-3">
              <div className="space-y-0.5">
                <span className="font-semibold text-white block">Weekly Standby Backup Schedules</span>
                <span className="text-slate-400 text-[11px]">Simulates download transfers automatically to safe offline disks.</span>
              </div>
              <input 
                type="checkbox" 
                checked={toggles.automaticBackups}
                onChange={() => setToggles({ ...toggles, automaticBackups: !toggles.automaticBackups })}
                className="w-4 h-4 rounded text-sage-medium bg-white/5 border-white/10 focus:ring-sage-light font-sans"
              />
            </div>
          </div>
        </div>

        {/* API secret credentials */}
        <div className="rounded-2xl border border-sage-dark/30 bg-sage-slate/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
            <KeyRound className="w-5 h-5 text-sage-medium" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Google Secret Key Panel</h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Required exclusively for headless CRM deployments or integrating customized third-party scheduling hooks. Ensure credentials are hid from third-party networks.
          </p>

          <div className="flex gap-2 text-xs">
            <input 
              type={showApiKey && isUserAdmin ? 'text' : 'password'}
              readOnly
              value={isUserAdmin ? "sk_zyven_live_7294x0201bc9481ad6f32e" : "••••••••••••••••••••••••••••••••"}
              className="flex-1 bg-neutral-900 border border-white/10 rounded-xl py-2.5 px-3 text-slate-300 focus:outline-none font-mono tracking-widest"
            />
            
            {isUserAdmin ? (
              <>
                <button 
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  {showApiKey ? 'Hide' : 'Reveal'}
                </button>
                <button 
                  type="button"
                  onClick={handleCopyApi}
                  className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </>
            ) : (
              <span className="flex items-center gap-1 px-3 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl font-mono text-[10px] font-bold uppercase">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                Access Blocked
              </span>
            )}
          </div>
        </div>

        {/* Global Save Controls */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button 
            type="submit"
            className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-sage-medium to-sage-dark hover:brightness-110 active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-[0_4px_15px_rgba(97,135,100,0.2)]"
          >
            <Save className="w-4 h-4" />
            <span>Store Settings Parameters</span>
          </button>
        </div>
      </form>
    </div>
  );
}
