import { useState } from 'react';
import { 
  Users, Briefcase, DollarSign, FileText, TrendingUp, Clock, AlertCircle, CheckCircle2 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell 
} from 'recharts';
import { Client, Project, Invoice, Activity } from '../types';

interface DashboardPageProps {
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  activities: Activity[];
  onNavigate: (tab: string) => void;
}

export default function DashboardPage({ 
  clients, 
  projects, 
  invoices, 
  activities,
  onNavigate 
}: DashboardPageProps) {
  
  // KPI Calculations
  const totalClients = clients.length;
  const activeProjects = projects.filter(p => p.status === 'in_progress' || p.status === 'review').length;
  
  // Revenue: Sum of all invoices with status 'paid'
  const paidRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);
    
  const pendingInvoicesCount = invoices.filter(inv => inv.status === 'pending').length;
  const pendingRevenue = invoices
    .filter(inv => inv.status === 'pending')
    .reduce((sum, inv) => sum + inv.total, 0);

  // Chart Data Generator: Monthly Revenue Forecast & Projects Status
  const revenueChartData = [
    { name: 'Jan', revenue: 12000, projects: 1 },
    { name: 'Feb', revenue: 19000, projects: 2 },
    { name: 'Mar', revenue: 15000, projects: 2 },
    { name: 'Apr', revenue: 27000, projects: 3 },
    { name: 'May', revenue: 35000, projects: 4 },
    { name: 'Jun', revenue: paidRevenue || 44500, projects: activeProjects + 1 }
  ];

  const projectStatusData = [
    { name: 'Planning', value: projects.filter(p => p.status === 'planning').length, color: '#06b6d4' },
    { name: 'In Progress', value: projects.filter(p => p.status === 'in_progress').length, color: '#6366f1' },
    { name: 'In Review', value: projects.filter(p => p.status === 'review').length, color: '#a855f7' },
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length, color: '#10b981' }
  ];

  // Upcoming deadlines (next 3 weeks) sorted
  const upcomingDeadlines = [...projects]
    .filter(p => p.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-container">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold tracking-tight text-white">
            Executive Control
          </h1>
          <p className="text-slate-400 mt-1.5 font-sans text-sm">
            Operational dashboard for Zyven Enterprise SaaS Client Hub.
          </p>
        </div>
        
        {/* Quick Date display */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-5 py-2 backdrop-blur-md">
          <Clock className="w-4 h-4 text-sage-light" id="header-clock-icon" />
          <span className="text-xs font-mono text-slate-300 font-semibold">
            System Local: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="kpi-grid">
        {/* Total Clients */}
        <div 
          onClick={() => onNavigate('clients')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-sage-medium/40 hover:bg-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
          id="kpi-clients-card"
        >
          <div className="absolute -right-6 -bottom-6 text-sage-medium/5 transition-transform duration-500 group-hover:scale-110">
            <Users className="w-32 h-32" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">Total Clients</span>
            <div className="rounded-2xl bg-sage-medium/10 p-2.5 text-sage-light border border-sage-medium/20">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold font-display text-white tracking-tight">{totalClients}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <TrendingUp className="w-3 h-3" />
              <span>+18% this month</span>
            </p>
          </div>
        </div>

        {/* Active Projects */}
        <div 
          onClick={() => onNavigate('projects')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-purple-500/40 hover:bg-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
          id="kpi-projects-card"
        >
          <div className="absolute -right-6 -bottom-6 text-purple-500/5 transition-transform duration-500 group-hover:scale-110">
            <Briefcase className="w-32 h-32" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">Active Projects</span>
            <div className="rounded-2xl bg-purple-500/10 p-2.5 text-purple-400 border border-purple-500/20">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold font-display text-white tracking-tight">{activeProjects}</h3>
            <p className="mt-1 text-xs text-slate-400 font-medium">
              {projects.filter(p => p.status === 'completed').length} completed projects
            </p>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div 
          onClick={() => onNavigate('invoices')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-emerald-500/40 hover:bg-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
          id="kpi-revenue-card"
        >
          <div className="absolute -right-6 -bottom-6 text-emerald-500/5 transition-transform duration-500 group-hover:scale-110">
            <DollarSign className="w-32 h-32" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">Total Revenue</span>
            <div className="rounded-2xl bg-emerald-500/10 p-2.5 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold font-display text-white tracking-tight">
              ${paidRevenue.toLocaleString()}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400 font-medium font-sans">
              <TrendingUp className="w-3 h-3" />
              <span>Stable cash flow</span>
            </p>
          </div>
        </div>

        {/* Pending Invoices */}
        <div 
          onClick={() => onNavigate('invoices')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-amber-500/40 hover:bg-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
          id="kpi-invoice-card"
        >
          <div className="absolute -right-6 -bottom-6 text-amber-500/5 transition-transform duration-500 group-hover:scale-110">
            <FileText className="w-32 h-32" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">Pending Invoices</span>
            <div className="rounded-2xl bg-amber-500/10 p-2.5 text-amber-400 border border-amber-500/20">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold font-display text-white tracking-tight">
              ${pendingRevenue.toLocaleString()}
            </h3>
            <p className="mt-1 text-xs text-slate-400 font-medium font-sans">
              Across {pendingInvoicesCount} invoices pending payment
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="charts-and-visuals">
        {/* Revenue Area Chart */}
        <div className="col-span-1 lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md overflow-hidden shadow-2xl relative" id="revenue-overview-chart">
          <div className="absolute inset-0 bg-blue-500/1 opacity-[0.02] pointer-events-none" />
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-display font-bold text-white">Revenue Overview</h4>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Monthly billing & incoming receipts tracking</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-sage-light shadow-[0_0_8px_rgba(156,176,128,0.5)]"></span>
              <span className="text-xs text-slate-300 font-medium">Revenue ($)</span>
            </div>
          </div>
          
          <div className="h-72 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgb(97, 135, 100)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="rgb(97, 135, 100)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  stroke="#475569" 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#475569" 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `$${val / 1000}k`}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(5, 5, 7, 0.95)', 
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#9CB080' }}
                  cursor={{ stroke: 'rgba(97, 135, 100, 0.15)', strokeWidth: 1 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#9CB080" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Projects Performance Breakdown */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md flex flex-col justify-between shadow-2xl relative" id="project-status-chart">
          <div className="absolute inset-0 bg-purple-500/1 opacity-[0.02] pointer-events-none" />
          <div>
            <h4 className="text-lg font-display font-bold text-white">Project Pipeline</h4>
            <p className="text-xs text-slate-400 font-sans mt-0.5">Total counts of ongoing vs closed mandates</p>
          </div>

          <div className="h-44 w-full font-mono text-xs my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#475569" tickLine={false} axisLine={false} tickFormatter={(val) => val.split(' ')[0]} />
                <YAxis stroke="#475569" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(5, 5, 7, 0.95)', 
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-2">
            {projectStatusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs border-b border-white/5 pb-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300 font-sans">{item.name}</span>
                </div>
                <span className="font-mono font-semibold text-white">{item.value} {item.value === 1 ? 'Project' : 'Projects'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity and Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="bottom-dashboard-sections">
        {/* Recent Activity */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md shadow-2xl relative" id="recent-activity-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-lg font-display font-bold text-white">Recent Activities</h4>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Corporate event ledger and work updates</p>
            </div>
            <button 
              onClick={() => onNavigate('notifications')}
              className="text-xs font-semibold text-sage-light hover:brightness-110 transition-colors cursor-pointer"
            >
              Audits View
            </button>
          </div>

          <div className="space-y-3.5 max-h-[320px] overflow-y-auto pr-1">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start gap-4 p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex shrink-0">
                  <img 
                    src={act.user.avatar} 
                    alt={act.user.name} 
                    className="w-8 h-8 rounded-full border border-white/10 object-cover" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{act.title}</span>
                    <span className="text-[10px] font-mono text-slate-500">{act.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{act.description}</p>
                  <div className="flex items-center gap-1.5 text-[10px] text-sage-light font-mono">
                    <span>By:</span>
                    <span>{act.user.name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Project Milestones / Deadlines */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md shadow-2xl relative" id="upcoming-deadlines-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-lg font-display font-bold text-white">Project Projections</h4>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Closest deadline benchmarks</p>
            </div>
            <button 
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-sage-light hover:brightness-110 transition-colors cursor-pointer"
            >
              All Projects
            </button>
          </div>

          <div className="space-y-3">
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((proj) => {
                const daysDiff = Math.ceil(
                  (new Date(proj.dueDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)
                );
                const isVeryClose = daysDiff <= 10;
                
                return (
                  <div 
                    key={proj.id} 
                    className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-sage-medium/20 hover:bg-white/[0.07] transition-all duration-300"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white font-sans">{proj.name}</span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full font-mono uppercase bg-white/5 border border-white/10 ${
                          proj.status === 'completed' ? 'text-emerald-400' : proj.status === 'in_progress' ? 'text-sage-light' : 'text-purple-400'
                        }`}>
                          {proj.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans">{proj.clientName} | Budget: ${proj.budget.toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-4 justify-between md:justify-end">
                      {/* Linear progression bar */}
                      <div className="w-24 bg-white/10 h-1.5 rounded-full overflow-hidden hidden md:block">
                        <div 
                          className="bg-gradient-to-r from-sage-medium to-sage-light h-full rounded-full"
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                      
                      {/* Due countdown */}
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-xs font-mono font-semibold text-slate-200">
                          {isVeryClose ? (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-sage-medium shrink-0" />
                          )}
                          <span>{proj.dueDate}</span>
                        </div>
                        <span className={`text-[10px] font-mono ${isVeryClose ? 'text-rose-400' : 'text-slate-400'}`}>
                          {daysDiff > 0 ? `${daysDiff} days left` : 'Due today'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <CheckCircle2 className="w-10 h-10 mb-2 text-indigo-500/40" />
                <p className="text-sm">No impending project deadlines</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
