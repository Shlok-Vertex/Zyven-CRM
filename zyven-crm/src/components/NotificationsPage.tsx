import { useState } from 'react';
import { 
  Bell, FileText, CheckCircle, Trash2, Users, Briefcase, 
  Settings, Zap, ShieldCheck, MailCheck, AlertTriangle 
} from 'lucide-react';
import { Activity } from '../types';

interface NotificationsPageProps {
  notifications: Activity[];
  onClearNotification: (id: string) => void;
  onClearAllNotifications: () => void;
}

export default function NotificationsPage({
  notifications,
  onClearNotification,
  onClearAllNotifications
}: NotificationsPageProps) {
  
  // States
  const [filterType, setFilterType] = useState<Activity['type'] | 'all'>('all');

  const filteredNotifications = notifications.filter(
    n => filterType === 'all' || n.type === filterType
  );

  const getNotificationIcon = (type: Activity['type']) => {
    switch (type) {
      case 'client':
        return <Users className="w-5 h-5 text-indigo-400" />;
      case 'project':
        return <Briefcase className="w-5 h-5 text-purple-400" />;
      case 'invoice':
        return <FileText className="w-5 h-5 text-amber-400" />;
      case 'task':
        return <Zap className="w-5 h-5 text-teal-400" />;
      case 'system':
        return <Settings className="w-5 h-5 text-sage-light" />;
    }
  };

  const getBorderColor = (type: Activity['type']) => {
    switch (type) {
      case 'client': return 'border-indigo-505 border-indigo-500/10';
      case 'project': return 'border-purple-505 border-purple-500/10';
      case 'invoice': return 'border-amber-505 border-amber-500/10';
      case 'task': return 'border-teal-505 border-teal-500/10';
      case 'system': return 'border-sage-medium/30 border-sage-medium/10';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-sage-light to-sage-medium bg-clip-text text-transparent">
            System Audits & Feed
          </h2>
          <p className="text-sm text-slate-400">
            Audit automatic notification broadcasts, review logs, and acknowledge alarms
          </p>
        </div>

        {notifications.length > 0 && (
          <button 
            onClick={onClearAllNotifications}
            className="flex items-center gap-1.5 px-4 py-1.5 border border-rose-500/15 bg-rose-500/10 text-rose-400 hover:bg-rose-500/15 hover:border-rose-500/30 text-xs font-bold rounded-full active:scale-95 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Mark All Cleared</span>
          </button>
        )}
      </div>

      {/* Filter Tabs Row */}
      <div className="flex flex-wrap gap-1.5 bg-slate-900/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        {(['all', 'client', 'project', 'invoice', 'task', 'system'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`text-xs px-4 py-2 rounded-xl border font-semibold capitalize transition-all ${
              filterType === type 
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.1)]' 
                : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
            }`}
          >
            {type === 'all' ? 'All Broadcasts' : type}
          </button>
        ))}
      </div>

      {/* Feed List Output */}
      <div className="space-y-4" id="notifications-feed-list-box">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`flex items-start justify-between gap-4 p-4 rounded-2xl border ${getBorderColor(notif.type)} bg-slate-900/20 backdrop-blur-md hover:bg-slate-950/20 transition-all duration-300`}
            >
              <div className="flex items-start gap-4">
                {/* Visual Avatar / Icon container */}
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                  {getNotificationIcon(notif.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white font-sans">{notif.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-bold tracking-wider leading-none">
                      {notif.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-450 text-slate-300">{notif.description}</p>
                  
                  {/* Metadata link footer */}
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500">
                    <span className="text-slate-600">Issued:</span>
                    <span>{notif.timestamp}</span>
                    <span>•</span>
                    <span className="text-slate-600">By Admin:</span>
                    <span className="text-indigo-400 font-bold">{notif.user.name}</span>
                  </div>
                </div>
              </div>

              {/* Clear action */}
              <button 
                onClick={() => onClearNotification(notif.id)}
                className="p-1 px-2 text-slate-500 hover:text-indigo-400 font-mono text-[10px] hover:bg-white/5 rounded-lg border border-transparent hover:border-white/5 transition-all text-right self-center"
              >
                Acknowledge
              </button>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-dashed border-white/10 bg-slate-900/10 backdrop-blur-md">
            <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20 mb-4 animate-pulse">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-sans font-semibold text-white">Audits log is clear</h3>
            <p className="text-slate-400 text-xs mt-1 max-w-sm">
              All ongoing events and alerts have been formally acknowledged. No warnings detected.
            </p>
          </div>
        )}
      </div>

      {/* Security alert footnote */}
      <div className="rounded-2xl border border-white/5 bg-slate-950/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <h4 className="font-semibold text-white">Zyven CRM Shield Log Enabled</h4>
            <p className="text-slate-400">All direct database modifications and administrative operations are securely signed.</p>
          </div>
        </div>
        <div className="font-mono text-[10px] text-slate-500 bg-white/5 px-3 py-1 rounded-lg border border-white/5">
          SHA: F293-8A20-91BC-3A12
        </div>
      </div>
    </div>
  );
}
