import React, { useState } from 'react';
import { 
  Search, Grid, List, Plus, X, Phone, Mail, Globe, 
  Trash2, MessageSquare, PlusCircle, CheckCircle, AlertCircle, FileSpreadsheet
} from 'lucide-react';
import { Client, TaskNote, Activity } from '../types';

interface ClientsPageProps {
  clients: Client[];
  onAddClient: (newClient: Client) => void;
  onAddNote: (clientId: string, noteContent: string) => void;
  onDeleteClient: (clientId: string) => void;
}

export default function ClientsPage({ 
  clients, 
  onAddClient, 
  onAddNote, 
  onDeleteClient 
}: ClientsPageProps) {
  
  // UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'lead'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  
  // New Client Form inputs
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    status: 'lead' as 'active' | 'inactive' | 'lead',
    industry: '',
    revenue: ''
  });

  // Filter and search
  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.industry.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = filterStatus === 'all' || client.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleOpenClientDetails = (client: Client) => {
    setSelectedClient(client);
  };

  const handleAddClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.company || !formData.email) return;

    const newClient: Client = {
      id: 'c_' + Date.now(),
      name: formData.name,
      company: formData.company,
      email: formData.email,
      phone: formData.phone || '+1 (555) 000-0000',
      status: formData.status,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?w=150&auto=format&fit=crop&q=80`,
      industry: formData.industry || 'Technology Solutions',
      revenue: Number(formData.revenue) || 0,
      notes: [],
      activities: [
        {
          id: 'act_' + Date.now(),
          type: 'client',
          title: 'Account Provisioned',
          description: `Formally onboarded client to the Zyven Core CRM.`,
          timestamp: 'Just now',
          user: { name: 'You (Systems Operator)', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80' }
        }
      ]
    };

    onAddClient(newClient);
    setIsAddModalOpen(false);
    // Reset form
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      status: 'lead',
      industry: '',
      revenue: ''
    });
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedClient) return;

    onAddNote(selectedClient.id, newNoteText.trim());
    
    // Update local modal view state so note renders immediately
    const updatedClient = clients.find(c => c.id === selectedClient.id);
    if (updatedClient) {
      // Re-read or push instantly for fluid local modal rendering
      const tempNote: TaskNote = {
        id: 'n_' + Date.now(),
        author: 'You (Systems Operator)',
        content: newNoteText.trim(),
        createdAt: new Date().toISOString()
      };
      setSelectedClient({
        ...selectedClient,
        notes: [tempNote, ...selectedClient.notes]
      });
    }

    setNewNoteText('');
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Counter Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-4xl font-display font-bold text-white">
            Clients Hub
          </h2>
          <p className="text-sm text-slate-400 font-sans mt-1">
            Audit partner profiles, track notes history, and organize accounts ({filteredClients.length} of {clients.length})
          </p>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-sage-dark to-sage-medium text-sm font-bold text-white shadow-[0_4px_20px_rgba(97,135,100,0.25)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          id="add-client-modal-trigger"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client Profile</span>
        </button>
      </div>

      {/* Search and Filters Hub */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white/[0.03] border border-white/10 rounded-3xl p-4 backdrop-blur-md">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search name, company, email, or vertical..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sage-light/50 transition-all font-sans"
          />
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 md:col-span-5">
          {(['all', 'active', 'lead', 'inactive'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`text-xs px-4 py-1.5 rounded-full border font-semibold capitalize transition-all cursor-pointer ${
                filterStatus === status 
                  ? 'bg-white/15 border-white/15 text-white' 
                  : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* View Toggle */}
        <div className="flex items-center justify-end gap-1.5 md:col-span-2 border-t border-white/10 pt-3 md:pt-0 md:border-t-0">
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-full border transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white/10 border-white/10 text-white' : 'bg-white/5 border-white/5 text-slate-400'}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-full border transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-white/10 border-white/10 text-white' : 'bg-white/5 border-white/5 text-slate-400'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredClients.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-dashed border-white/10 bg-slate-900/10 backdrop-blur-md">
          <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20 mb-4 animate-pulse">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-sans font-semibold text-white">No matches detected</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-sm">
            Adjust your keyword filters or record another client profile in the directory.
          </p>
        </div>
      )}

      {/* Grid Mode Rendering */}
      {viewMode === 'grid' && filteredClients.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="clients-grid-container">
          {filteredClients.map((client) => (
            <div 
              key={client.id}
              onClick={() => handleOpenClientDetails(client)}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md hover:border-sage-medium/40 hover:bg-white/[0.08] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.1)]"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img 
                    src={client.avatar} 
                    alt={client.name} 
                    className="w-12 h-12 rounded-xl object-cover border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-white font-sans group-hover:text-sage-light transition-colors">{client.name}</h3>
                    <p className="text-xs text-slate-400">{client.company}</p>
                  </div>
                </div>
                
                {/* Status indicator */}
                <span className={`text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-md ${
                  client.status === 'active' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : client.status === 'lead'
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {client.status}
                </span>
              </div>

              <div className="mt-5 pt-4 border-t border-white/5 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span className="truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  <span>{client.industry}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 font-mono bg-white/[0.02] p-2 rounded-lg border border-white/5">
                <span>Notes Log: {client.notes.length}</span>
                <span className="text-slate-300 font-semibold">${(client.revenue || 0).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List Mode Rendering */}
      {viewMode === 'list' && filteredClients.length > 0 && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md shadow-xl" id="clients-list-container">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Client Name</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Company</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Industry</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Account Value</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredClients.map((client) => (
                <tr 
                  key={client.id}
                  onClick={() => handleOpenClientDetails(client)}
                  className="hover:bg-white/[0.02] transition-colors cursor-pointer group"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={client.avatar} 
                        alt={client.name} 
                        className="w-10 h-10 rounded-xl object-cover border border-white/10"
                        referrerPolicy="no-referrer"
                      />
                      <div className="font-sans">
                        <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{client.name}</p>
                        <p className="text-xs text-slate-400">{client.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-300">{client.company}</td>
                  <td className="p-4 text-slate-400 font-sans">{client.industry}</td>
                  <td className="p-4 font-mono text-slate-300">${(client.revenue || 0).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-mono font-semibold tracking-wide uppercase px-2.5 py-1 rounded-md ${
                      client.status === 'active' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.1)]' 
                        : client.status === 'lead'
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {client.status}
                    </span>
                  </td>
                  <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => onDeleteClient(client.id)}
                      className="p-1.5 rounded-lg border border-white/5 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/5 transition-all"
                      title="Decommission Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Client Profile Details & Notes History */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="client-details-modal">
          <div className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
            {/* Background glow visual */}
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedClient.avatar} 
                  alt={selectedClient.name} 
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/20"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-xl font-bold text-white font-sans">{selectedClient.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-300 font-medium">{selectedClient.company}</span>
                    <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {selectedClient.industry}
                    </span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedClient(null)}
                className="p-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content divided info / Notes */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6 overflow-y-auto pr-1 z-10 flex-1">
              {/* Contact card */}
              <div className="md:col-span-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-500 border-b border-white/10 pb-1">Contact Particulars</h4>
                
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5">
                    <Mail className="w-4 h-4 text-indigo-400" />
                    <span className="text-slate-300 truncate font-mono">{selectedClient.email}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5">
                    <Phone className="w-4 h-4 text-indigo-400" />
                    <span className="text-slate-300 font-mono">{selectedClient.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5">
                    <Globe className="w-4 h-4 text-indigo-400" />
                    <span className="text-slate-300">{selectedClient.industry}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">Direct Value Estimate</div>
                  <div className="text-lg font-bold text-white mt-1">${(selectedClient.revenue || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Sum of active commercial service agreements.</div>
                </div>
              </div>

              {/* Notes Feed and Add Note form */}
              <div className="md:col-span-7 flex flex-col h-full min-h-[250px]">
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-500 border-b border-white/10 pb-1 mb-3">Enterprise Logs & Observations</h4>
                
                {/* Notes list */}
                <div className="space-y-2 flex-1 overflow-y-auto max-h-[200px] mb-3 pr-1">
                  {selectedClient.notes && selectedClient.notes.length > 0 ? (
                    selectedClient.notes.map((note) => (
                      <div key={note.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
                        <p className="text-slate-200 leading-relaxed font-sans">{note.content}</p>
                        <div className="flex items-center justify-between text-[10px] text-indigo-400 font-mono">
                          <span>By: {note.author}</span>
                          <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center text-slate-500">
                      <MessageSquare className="w-6 h-6 mb-1 text-slate-600" />
                      <p className="text-[11px]">No notes logged yet. Log a prompt below.</p>
                    </div>
                  )}
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNoteSubmit} className="mt-auto">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Type a new corporate note..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                    />
                    <button 
                      type="submit"
                      className="px-3.5 py-2 hover:bg-indigo-600 bg-indigo-500 text-white rounded-xl text-xs font-semibold active:scale-95 transition-all flex items-center justify-center"
                    >
                      Log
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Client profile form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-client-modal">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Provision New Client Profile</h3>
                <p className="text-xs text-slate-400 mt-1">Onboard accounts into the central directory.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddClientSubmit} className="space-y-4 relative z-10 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Contact Full Name</label>
                  <input 
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Sarah Jenkins"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Corporate Company Name</label>
                  <input 
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Quantum Tech"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium font-sans">Business Email</label>
                  <input 
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="sarah@quantumtech.io"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Business Direct Phone ID</label>
                  <input 
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 234-5678"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Account Value Target</label>
                  <input 
                    type="number"
                    value={formData.revenue}
                    onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                    placeholder="45000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Core Market Vertical / Industry</label>
                  <input 
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="SaaS / Technology"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Initial Status Pipeline</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="lead">Sales Lead</option>
                    <option value="active">Active Client</option>
                    <option value="inactive">Inactive Client</option>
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
                  className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]"
                >
                  Complete Provisioning
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
