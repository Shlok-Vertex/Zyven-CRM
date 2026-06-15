import React, { useState } from 'react';
import { 
  FileText, Plus, Search, Folder, Download, Share2, 
  Trash2, UploadCloud, Info, Check, X, Grid, Heart, ChevronRight 
} from 'lucide-react';
import { CRMFile } from '../types';

interface FilesPageProps {
  files: CRMFile[];
  onUploadFile: (newFile: CRMFile) => void;
  onDeleteFile: (fileId: string) => void;
}

export default function FilesPage({ 
  files, 
  onUploadFile, 
  onDeleteFile 
}: FilesPageProps) {
  
  // UI States
  const [filterCategory, setFilterCategory] = useState<CRMFile['category'] | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activeFolderFilter, setActiveFolderFilter] = useState<string | null>(null);

  // Form input values
  const [formData, setFormData] = useState({
    name: '',
    size: '4.2 MB',
    category: 'document' as CRMFile['category'],
    sharedWith: 'Sarah Jenkins'
  });

  // Storage Stats Calculator
  const totalVolumeGB = 100;
  const utilizedVolumeGB = 48.6;
  const progressRatio = Math.round((utilizedVolumeGB / totalVolumeGB) * 100);

  const folders = [
    { name: 'Core Contract Archives', count: 12, size: '20.4 MB', filterKey: 'contract' },
    { name: 'Identity & Brand Guidelines', count: 8, size: '112.5 MB', filterKey: 'image' },
    { name: 'Technical Architectural Plans', count: 5, size: '14.2 MB', filterKey: 'document' }
  ];

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          file.sharedWith.toLowerCase().includes(searchQuery.toLowerCase());
    
    // category filter
    const matchesCategory = filterCategory === 'all' || file.category === filterCategory;

    // folder filter
    const matchesFolder = !activeFolderFilter || file.category === activeFolderFilter;

    return matchesSearch && matchesCategory && matchesFolder;
  });

  const getCategoryIcon = (category: CRMFile['category']) => {
    switch (category) {
      case 'document': return 'text-sage-light bg-sage-medium/10 border-sage-medium/20';
      case 'image': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      case 'sheet': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'contract': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    // append suitable file extension based on category
    let finalName = formData.name.trim();
    if (formData.category === 'document' && !finalName.endsWith('.pdf') && !finalName.endsWith('.docx')) {
      finalName += '.pdf';
    } else if (formData.category === 'image' && !finalName.endsWith('.fig') && !finalName.endsWith('.png')) {
      finalName += '.fig';
    } else if (formData.category === 'sheet' && !finalName.endsWith('.xlsx')) {
      finalName += '.xlsx';
    } else if (formData.category === 'contract' && !finalName.endsWith('.pdf')) {
      finalName += '-SalesAgreement.pdf';
    }

    const newCRMFile: CRMFile = {
      id: 'file_' + Date.now(),
      name: finalName,
      size: formData.size || '3.5 MB',
      type: formData.category === 'document' ? 'PDF Document' : 
            formData.category === 'image' ? 'Figma Vector Archive' :
            formData.category === 'sheet' ? 'Excel Sheet Workbook' : 'Signed Legal Contract',
      category: formData.category,
      sharedWith: formData.sharedWith,
      uploadedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onUploadFile(newCRMFile);
    setIsUploadOpen(false);

    // Reset Form
    setFormData({
      name: '',
      size: '4.2 MB',
      category: 'document',
      sharedWith: 'Sarah Jenkins'
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-indigo-100 to-purple-200 bg-clip-text text-transparent">
            File Custody
          </h2>
          <p className="text-sm text-slate-400">
            Secure client asset hosting, contract documentation, and campaign imagery
          </p>
        </div>

        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(99,102,241,0.3)] hover:brightness-110 active:scale-95 transition-all"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload File Assets</span>
        </button>
      </div>

      {/* Storage and Statistics Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch" id="storage-statistics-container">
        {/* Memory allocation */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-slate-900/30 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-base font-semibold text-white">Central Storage Distribution</h4>
            <p className="text-xs text-slate-400">Active memory cache consumed by client assets.</p>
          </div>

          <div className="my-6 space-y-3">
            <div className="h-4 bg-slate-800 rounded-full flex overflow-hidden border border-white/5 p-0.5">
              <div className="h-full bg-sage-medium rounded-l-md" style={{ width: '25%' }} title="Docs: 25%" />
              <div className="h-full bg-purple-400" style={{ width: '40%' }} title="Images: 40%" />
              <div className="h-full bg-emerald-400" style={{ width: '15%' }} title="Sheets: 15%" />
              <div className="h-full bg-amber-400 rounded-r-md" style={{ width: '10%' }} title="Contracts: 10%" />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[10px] uppercase font-mono font-bold tracking-wide">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sage-medium inline-block"/> <span className="text-slate-350">Docs (12.4 GB)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-purple-400 inline-block"/> <span className="text-slate-350">Creative (24.1 GB)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-400 inline-block"/> <span className="text-slate-350">Sheets (8.5 GB)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"/> <span className="text-slate-350">Contracts (3.6 GB)</span></div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-4 border-t border-white/5">
            <span className="text-slate-400">Utilized Capacity:</span>
            <span className="font-mono text-white font-bold">{utilizedVolumeGB} GB of {totalVolumeGB} GB ({progressRatio}% utilized)</span>
          </div>
        </div>

        {/* Micro audit details */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-slate-900/30 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="flex items-center gap-2 text-indigo-400">
            <Info className="w-5 h-5 shrink-0" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Storage Protocol SLA</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mt-3">
            All files hosted in the Zyven repository are automatically encrypted end-to-end and stored redundantly. Future Firebase integrations will enable direct Cloud Storage bucket uploads.
          </p>
          <div className="text-[10px] font-mono text-indigo-400 mt-4 bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20 text-center">
            ACTIVE ENCRYPTION: SHA-256
          </div>
        </div>
      </div>

      {/* Directory Folders */}
      <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-500">Core Directory Folders</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="folders-grid-list">
        {folders.map((fold, idx) => (
          <div 
            key={idx}
            onClick={() => setActiveFolderFilter(
              activeFolderFilter === fold.filterKey ? null : fold.filterKey
            )}
            className={`group rounded-2xl border p-4 cursor-pointer backdrop-blur-md transition-all duration-300 flex items-center justify-between ${
              activeFolderFilter === fold.filterKey 
                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                : 'bg-slate-900/40 border-white/10 hover:border-indigo-500/20 hover:bg-slate-900/80 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Folder className={`w-8 h-8 ${activeFolderFilter === fold.filterKey ? 'text-indigo-400' : 'text-indigo-450 text-indigo-550 text-indigo-500 opacity-60'} shrink-0`} />
              <div>
                <h4 className="text-xs font-bold font-sans">{fold.name}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">{fold.count} Objects | {fold.size}</p>
              </div>
            </div>
            
            {activeFolderFilter === fold.filterKey ? (
              <span className="text-[9px] font-mono font-bold uppercase text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-550">Active Filter</span>
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
            )}
          </div>
        ))}
      </div>

      {/* Categories Tabs & Search bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-900/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        <div className="relative lg:col-span-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search filenames or shared client party..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/50 transition-all font-sans"
          />
        </div>

        {/* Category triggers */}
        <div className="flex flex-wrap items-center gap-1.5 lg:col-span-6 lg:justify-end">
          {(['all', 'document', 'image', 'sheet', 'contract'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`text-xs px-3.5 py-1.5 rounded-lg border font-semibold capitalize transition-all ${
                filterCategory === cat 
                  ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300' 
                  : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* File Vault Records Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/20 backdrop-blur-xl" id="files-list-table">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-xs uppercase font-mono tracking-wider text-slate-400 font-semibold">
              <th className="p-4">Vault Filename</th>
              <th className="p-4">File Format Category</th>
              <th className="p-4">Shared Key Party</th>
              <th className="p-4">Weight Size</th>
              <th className="p-4">Upload Timestamp</th>
              <th className="p-4 text-right">Delete Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {filteredFiles.map((f) => (
              <tr 
                key={f.id}
                className="hover:bg-white/[0.02] transition-colors group"
              >
                <td className="p-4 font-semibold text-white truncate max-w-sm">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border shrink-0 ${getCategoryIcon(f.category)}`}>
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="font-sans group-hover:text-indigo-300 transition-colors">{f.name}</span>
                  </div>
                </td>
                <td className="p-4 capitalize text-slate-400 font-mono text-xs">{f.type}</td>
                <td className="p-4 text-slate-350 font-sans">{f.sharedWith}</td>
                <td className="p-4 font-mono text-slate-400 text-xs">{f.size}</td>
                <td className="p-4 font-mono text-slate-400 text-xs">{f.uploadedAt}</td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => onDeleteFile(f.id)}
                    className="p-1.5 rounded-lg border border-white/5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all cursor-pointer"
                    title="Evict asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}

            {filteredFiles.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-550 opacity-40 font-sans text-xs">
                  No managed repository records match your constraints.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Upload file simulation */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-file-overlay-modal">
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden text-xs">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Simulate Repository Upload</h3>
                <p className="text-xs text-slate-400 mt-1">Host campaign files or legal client assets safely.</p>
              </div>
              <button 
                onClick={() => setIsUploadOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold font-sans">Object Name Title (Without Extension)</label>
                <input 
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="E.g. Lunar-SaaS-Architecture-Outline"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Core Asset Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none"
                  >
                    <option value="document">Technical Document (PDF)</option>
                    <option value="image">Design Prototype (Figma)</option>
                    <option value="sheet">Financial Calculation (Excel)</option>
                    <option value="contract">Legal Agreement (Docx)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Specific Shared Party</label>
                  <input 
                    type="text"
                    required
                    value={formData.sharedWith}
                    onChange={(e) => setFormData({ ...formData, sharedWith: e.target.value })}
                    placeholder="E.g. Sarah Jenkins"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">File Allocation Size</label>
                <input 
                  type="text"
                  required
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  placeholder="E.g. 14.2 MB"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none"
                />
              </div>

              {/* Elegant mockup dropzone wrapper */}
              <div className="border border-dashed border-white/15 p-6 rounded-xl text-center bg-white/[0.01]">
                <UploadCloud className="w-8 h-8 mx-auto text-indigo-500/40 mb-2 animate-bounce" />
                <p className="text-[10px] text-slate-400">Drag files here to simulate or trigger standard uploads.</p>
                <p className="text-[9px] text-slate-500 font-mono mt-1">Acceptable types: pdf, xlsx, fig, docx up to 100MB</p>
              </div>

              <div className="pt-4 flex justify-end gap-3 text-xs font-sans">
                <button 
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2 hover:bg-white/5 text-slate-300 rounded-xl font-medium border border-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]"
                >
                  Commit Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
