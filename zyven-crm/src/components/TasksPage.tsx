import React, { useState } from 'react';
import { 
  X, Plus, ArrowLeft, ArrowRight, Clock, Star, 
  Trash2, User, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { Task } from '../types';

interface TasksPageProps {
  tasks: Task[];
  onAddTask: (newTask: Task) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TasksPage({ 
  tasks, 
  onAddTask, 
  onUpdateTaskStatus, 
  onDeleteTask 
}: TasksPageProps) {
  
  // States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Form values
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    status: 'todo' as Task['status'],
    dueDate: '',
    assigneeName: 'Alex Carter',
    assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  });

  const columns: { id: Task['status']; title: string; color: string; border: string }[] = [
    { id: 'todo', title: 'To Do', color: 'bg-sage-medium/10 text-sage-light border-sage-medium/20', border: 'border-sage-medium/20' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-sage-dark/15 text-white border-sage-medium/25 shadow-[0_0_8px_rgba(97,135,100,0.15)]', border: 'border-sage-medium/20' },
    { id: 'review', title: 'Quality Audit', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', border: 'border-purple-500/20' },
    { id: 'completed', title: 'Completed', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', border: 'border-emerald-500/20' }
  ];

  const filteredTasksBySearch = tasks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'low':
        return 'bg-slate-800 text-slate-400 border border-white/5';
    }
  };

  // Drag and drop click simulation: shifting column left/right
  const handleShiftColumn = (task: Task, direction: 'left' | 'right') => {
    const statusOrder: Task['status'][] = ['todo', 'in_progress', 'review', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);
    
    let nextIndex = currentIndex;
    if (direction === 'left' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    } else if (direction === 'right' && currentIndex < statusOrder.length - 1) {
      nextIndex = currentIndex + 1;
    }

    if (nextIndex !== currentIndex) {
      onUpdateTaskStatus(task.id, statusOrder[nextIndex]);
    }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.dueDate) return;

    // assign random avatars based on chosen mock name
    let avatarUrl = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';
    if (formData.assigneeName.includes('Evelyn')) {
      avatarUrl = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80';
    } else if (formData.assigneeName.includes('Jordan')) {
      avatarUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
    } else if (formData.assigneeName.includes('David')) {
      avatarUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80';
    }

    const newTask: Task = {
      id: 't_' + Date.now(),
      title: formData.title,
      description: formData.description || 'Sprint task item.',
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate,
      assignee: {
        name: formData.assigneeName,
        avatar: avatarUrl
      }
    };

    onAddTask(newTask);
    setIsAddModalOpen(false);

    // Reset Form
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      dueDate: '',
      assigneeName: 'Alex Carter',
      assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    });
  };

  return (
    <div className="space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-indigo-100 to-teal-200 bg-clip-text text-transparent">
            Agile Kanban
          </h2>
          <p className="text-sm text-slate-400">
            Co-ordinate operations backlogs, optimize workflow pipelines and allocate assignments
          </p>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sage-dark to-sage-medium text-sm font-semibold text-white shadow-[0_4px_20px_rgba(97,135,100,0.3)] hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Formulate Task</span>
        </button>
      </div>

      {/* Global input search bar */}
      <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter sprint tasks by title or content keywords..."
          className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white/[0.07] transition-all font-sans"
        />
      </div>

      {/* Kanban Board columns wrapper */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6" id="tasks-board-columns">
        {columns.map((col) => {
          const colTasks = filteredTasksBySearch.filter(t => t.status === col.id);

          return (
            <div 
              key={col.id} 
              className={`rounded-2xl border ${col.border} bg-slate-950/20 p-4 shrink-0 flex flex-col justify-start relative`}
            >
              {/* Header column tags */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-md ${col.color}`}>
                    {col.title}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono font-semibold">({colTasks.length})</span>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] xl:max-h-[600px] pr-0.5">
                {colTasks.length > 0 ? (
                  colTasks.map((task) => (
                    <div 
                      key={task.id}
                      className="group rounded-xl border border-white/5 bg-slate-900/40 p-4 backdrop-blur-md hover:border-indigo-500/30 transition-all duration-300 relative"
                    >
                      <div className="flex items-start justify-between gap-2">
                        {/* Priority tag */}
                        <span className={`text-[9px] uppercase font-mono font-medium px-1.5 py-0.5 rounded ${getPriorityBadge(task.priority)}`}>
                          {task.priority} Priority
                        </span>

                        <button 
                          onClick={() => onDeleteTask(task.id)}
                          className="text-slate-500 hover:text-rose-400 hover:scale-105 pointer-events-auto transition-all p-1"
                          title="Erase task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="text-xs font-semibold text-white font-sans mt-2 group-hover:text-indigo-300 transition-colors leading-relaxed">
                        {task.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1 lines-clamp-2 leading-relaxed font-sans font-light">
                        {task.description}
                      </p>

                      {/* Assignee Avatar & Date Due */}
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <img 
                            src={task.assignee.avatar} 
                            alt={task.assignee.name} 
                            className="w-5 h-5 rounded-full object-cover border border-slate-900" 
                            title={`Assignee: ${task.assignee.name}`}
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[9px] text-slate-450 text-slate-400 font-mono font-light truncate max-w-24">{task.assignee.name.split(' ')[0]}</span>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{task.dueDate.split('-').slice(1).join('/')}</span>
                        </div>
                      </div>

                      {/* Direction Shift Controls (Pragmatic slide controls) */}
                      <div className="mt-3 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 transition-opacity pt-2 border-t border-dashed border-white/5">
                        <button
                          disabled={col.id === 'todo'}
                          onClick={() => handleShiftColumn(task, 'left')}
                          className="flex-1 max-w-10 hover:bg-slate-800 disabled:opacity-20 text-slate-400 py-1 rounded text-center text-[10px] font-bold border border-white/5 flex items-center justify-center transition-all disabled:pointer-events-none"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <span className="text-[9px] text-slate-500 font-mono font-medium lowercase">promote</span>
                        <button
                          disabled={col.id === 'completed'}
                          onClick={() => handleShiftColumn(task, 'right')}
                          className="flex-1 max-w-10 hover:bg-slate-800 disabled:opacity-20 text-slate-400 py-1 rounded text-center text-[10px] font-bold border border-white/5 flex items-center justify-center transition-all disabled:pointer-events-none"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-slate-650 opacity-40">
                    <CheckCircle2 className="w-8 h-8 mb-1.5 text-slate-500/30" />
                    <p className="text-[10px] font-mono">No active backlogs in column</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Formulate sprint task */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-task-overlay-modal">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden text-xs">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Formulate Agile Backlog</h3>
                <p className="text-xs text-slate-400 mt-1">Add actionable tasks to the operations board.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Backlog Task Title</label>
                <input 
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="E.g. Database replication integration setup"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-550 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Task Objective Details</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detail operations checklists and delivery parameters..."
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-white font-sans text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Critical Due Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-slate-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Operations Assignee</label>
                  <select 
                    value={formData.assigneeName}
                    onChange={(e) => setFormData({ ...formData, assigneeName: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Alex Carter">Alex Carter (Full Stack Eng)</option>
                    <option value="Evelyn Wood">Evelyn Wood (Motion Designer)</option>
                    <option value="Jordan Lee">Jordan Lee (Staff Architect)</option>
                    <option value="David Chen">David Chen (Systems PM)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium font-sans">Priority Surcharge Class</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Class Surcharge</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Sprint Column Lane</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Quality Audit Room</option>
                    <option value="completed">Completed</option>
                  </select>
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
                  Record Sprint Backlog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
