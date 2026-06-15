import React, { useState } from 'react';
import { 
  Plus, Calendar, DollarSign, CheckSquare, Sparkles, X, 
  Users, CheckCircle2, ChevronRight, Play, AlertTriangle 
} from 'lucide-react';
import { Project, Milestone, TeamMember } from '../types';

interface ProjectsPageProps {
  projects: Project[];
  clients: { id: string; name: string }[];
  onAddProject: (newProject: Project) => void;
  onUpdateMilestone: (projectId: string, milestoneId: string, completed: boolean) => void;
  onUpdateProjectStatus: (projectId: string, status: Project['status']) => void;
}

export default function ProjectsPage({ 
  projects, 
  clients,
  onAddProject, 
  onUpdateMilestone,
  onUpdateProjectStatus
}: ProjectsPageProps) {
  
  // States
  const [filterStatus, setFilterStatus] = useState<Project['status'] | 'all'>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Add Project Form values
  const [formData, setFormData] = useState({
    name: '',
    clientId: '',
    description: '',
    budget: '',
    dueDate: '',
    status: 'planning' as Project['status'],
    milestone1: '',
    milestone2: ''
  });

  const filteredProjects = projects.filter(p => filterStatus === 'all' || p.status === filterStatus);

  const totalBudgets = filteredProjects.reduce((sum, p) => sum + p.budget, 0);

  const getStatusStyle = (status: Project['status']) => {
    switch (status) {
      case 'planning': return 'bg-sage-medium/10 text-sage-light border border-sage-medium/20';
      case 'in_progress': return 'bg-sage-dark/15 text-white border border-sage-medium/20 shadow-[0_0_8px_rgba(97,135,100,0.1)]';
      case 'review': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    }
  };

  const handleOpenMilestones = (project: Project) => {
    setSelectedProject(project);
  };

  const handleToggleMilestone = (milestoneId: string, isNowCompleted: boolean) => {
    if (!selectedProject) return;

    onUpdateMilestone(selectedProject.id, milestoneId, isNowCompleted);
    
    // Locally recalculate state for instant responsive rendering inside the current modal
    const updatedMilestones = selectedProject.milestones.map(m => 
      m.id === milestoneId ? { ...m, status: (isNowCompleted ? 'completed' : 'pending') as 'completed' | 'pending' } : m
    );

    const completedCount = updatedMilestones.filter(m => m.status === 'completed').length;
    const computedProgress = Math.round((completedCount / updatedMilestones.length) * 100);

    setSelectedProject({
      ...selectedProject,
      milestones: updatedMilestones,
      progress: computedProgress
    });
  };

  const handleStatusChange = (status: Project['status']) => {
    if (!selectedProject) return;
    onUpdateProjectStatus(selectedProject.id, status);
    setSelectedProject({
      ...selectedProject,
      status
    });
  };

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.clientId || !formData.dueDate) return;

    const matchedClient = clients.find(c => c.id === formData.clientId);
    const clientName = matchedClient ? matchedClient.name : 'Unknown Client';

    const pathMilestones: Milestone[] = [];
    if (formData.milestone1.trim()) {
      pathMilestones.push({ id: 'm_' + Date.now() + '_1', title: formData.milestone1, status: 'pending', dueDate: formData.dueDate });
    }
    if (formData.milestone2.trim()) {
      pathMilestones.push({ id: 'm_' + Date.now() + '_2', title: formData.milestone2, status: 'pending', dueDate: formData.dueDate });
    }
    // guarantee at least 1 milestone
    if (pathMilestones.length === 0) {
      pathMilestones.push({ id: 'm_' + Date.now() + '_d', title: 'Initial Review Assets', status: 'pending', dueDate: formData.dueDate });
    }

    const newProject: Project = {
      id: 'p_' + Date.now(),
      name: formData.name,
      clientId: formData.clientId,
      clientName,
      description: formData.description || 'Enterprise solutions implementation program.',
      status: formData.status,
      progress: 0,
      team: [
        { name: 'Jordan Lee', role: 'Staff Engineer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
        { name: 'Evelyn Wood', role: 'UX Designer', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80' }
      ],
      budget: Number(formData.budget) || 12000,
      dueDate: formData.dueDate,
      milestones: pathMilestones
    };

    onAddProject(newProject);
    setIsAddModalOpen(false);
    setFormData({
      name: '',
      clientId: '',
      description: '',
      budget: '',
      dueDate: '',
      status: 'planning',
      milestone1: '',
      milestone2: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-sage-light to-sage-medium bg-clip-text text-transparent">
            Projects Portfolio
          </h2>
          <p className="text-sm text-slate-400">
            Track implementation progress, complete milestones and audit active budgets (${totalBudgets.toLocaleString()} active value)
          </p>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sage-dark to-sage-medium text-sm font-semibold text-white shadow-[0_4px_20px_rgba(97,135,100,0.3)] hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Launch Project</span>
        </button>
      </div>

      {/* Grid Filters */}
      <div className="flex flex-wrap gap-1.5 bg-slate-900/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        {(['all', 'planning', 'in_progress', 'review', 'completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`text-xs px-4 py-2 rounded-xl border font-semibold capitalize transition-all ${
              filterStatus === status 
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Projects Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="projects-item-grid">
        {filteredProjects.map((project) => {
          const completedMilestones = project.milestones.filter(m => m.status === 'completed').length;
          const totalMilestones = project.milestones.length;

          return (
            <div 
              key={project.id}
              onClick={() => handleOpenMilestones(project)}
              className="group cursor-pointer rounded-2xl border border-white/10 bg-slate-900/20 p-6 backdrop-blur-md hover:border-indigo-400/30 hover:bg-slate-950/20 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold">{project.clientName}</span>
                    <h3 className="text-base font-bold text-white font-sans mt-0.5 group-hover:text-indigo-300 transition-colors">{project.name}</h3>
                  </div>
                  <span className={`text-[10px] px-2.5 py-1 rounded-md capitalize font-mono font-medium ${getStatusStyle(project.status)}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-3 leading-relaxed font-sans line-clamp-2">{project.description}</p>
                
                {/* Micro KPIs */}
                <div className="grid grid-cols-2 gap-4 mt-5 bg-white/[0.02] border border-white/5 p-3 rounded-xl text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-slate-500 text-[10px] block font-sans">BUDGET ALLOCATION</span>
                    <span className="text-slate-300 font-semibold">${project.budget.toLocaleString()}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-500 text-[10px] block font-sans">MILESTONES COMPLETE</span>
                    <span className="text-slate-300 font-semibold">{completedMilestones}/{totalMilestones}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 space-y-4">
                {/* Progress bar info */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Total Program Sync</span>
                    <span className="font-mono text-slate-300 font-semibold">{project.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        project.status === 'completed' 
                          ? 'bg-emerald-500' 
                          : project.status === 'review' 
                          ? 'bg-purple-500' 
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                {/* Team member avatars & Due date */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex -space-x-2">
                    {project.team.map((m, idx) => (
                      <img 
                        key={idx}
                        src={m.avatar} 
                        alt={m.name} 
                        title={`${m.name} (${m.role})`}
                        className="w-7 h-7 rounded-full border border-slate-900 object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 font-mono text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Due: {project.dueDate}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Project Detail sheets / Milestones checkoff */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="project-activities-modal">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden">
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">{selectedProject.clientName}</span>
                <h3 className="text-lg font-bold text-white font-sans mt-0.5">{selectedProject.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedProject(null)}
                className="p-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* General Project state adjusters */}
            <div className="mt-5 space-y-4 relative z-10 border-t border-white/10 pt-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400">Total Program Sync</label>
                  <p className="font-mono text-lg font-bold text-white">{selectedProject.progress}% Finished</p>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">State Classification</label>
                  <select 
                    value={selectedProject.status}
                    onChange={(e) => handleStatusChange(e.target.value as any)}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-1.5 px-3 text-slate-300 mt-1"
                  >
                    <option value="planning">Planning Phase</option>
                    <option value="in_progress">In Progress Dev</option>
                    <option value="review">Audit & Review</option>
                    <option value="completed">Completed Product</option>
                  </select>
                </div>
              </div>

              {/* Checklists */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Operations Milestones Checklist</h4>
                <p className="text-[11px] text-slate-400">Toggling completion adjusts total project synergy progress values instantly.</p>
                
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {selectedProject.milestones.map((m) => (
                    <div 
                      key={m.id}
                      onClick={() => handleToggleMilestone(m.id, m.status === 'pending')}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        m.status === 'completed'
                          ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-300'
                          : 'bg-white/5 border-white/5 text-slate-400 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          m.status === 'completed' ? 'border-emerald-400 bg-emerald-500 text-white' : 'border-slate-500'
                        }`}>
                          {m.status === 'completed' && <span className="text-[10px]">✓</span>}
                        </div>
                        <span className="text-xs font-medium font-sans leading-none">{m.title}</span>
                      </div>
                      <span className="text-[9px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {m.dueDate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Launch Project form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-project-modal">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-sage-medium/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Schedule Project Initiative</h3>
                <p className="text-xs text-slate-400 mt-1">Deploy operational deliverables across key clients.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="space-y-4 relative z-10 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium font-sans">Project Initiative Title</label>
                <input 
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enterprise Core API System"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Associated Target Client</label>
                  <select 
                    required
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Select a client...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Direct Budget Allocation ($)</label>
                  <input 
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    placeholder="25000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Critical Completion Deadline</label>
                  <input 
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-slate-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Initial Lifecycle Phase</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="planning">Planning Setup</option>
                    <option value="in_progress">In Progress DEV</option>
                    <option value="review">In Review Audit</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarize key scope requirements..."
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 font-sans text-xs"
                />
              </div>

              {/* Milestones Blueprint */}
              <div className="space-y-2 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400">Define Initial Core Milestones</span>
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text"
                    value={formData.milestone1}
                    onChange={(e) => setFormData({ ...formData, milestone1: e.target.value })}
                    placeholder="E.g. Database schemas approved"
                    className="bg-white/5 border border-white/5 rounded-lg py-1.5 px-2 text-[11px] focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="text"
                    value={formData.milestone2}
                    onChange={(e) => setFormData({ ...formData, milestone2: e.target.value })}
                    placeholder="E.g. Integration alpha launch"
                    className="bg-white/5 border border-white/5 rounded-lg py-1.5 px-2 text-[11px] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 text-xs">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 hover:bg-white/5 text-slate-300 rounded-xl font-medium border border-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-sage-dark to-sage-medium text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgba(97,135,100,0.2)]"
                >
                  Confirm Initiative
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
