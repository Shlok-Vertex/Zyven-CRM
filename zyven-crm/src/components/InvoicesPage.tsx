import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Check, AlertCircle, FileText, Send, Calendar, 
  TrendingUp, Download, Printer, Plus, CreditCard 
} from 'lucide-react';
import { Invoice, InvoiceItem } from '../types';
import { generateInvoicePDF } from '../utils/pdfGenerator';

interface InvoicesPageProps {
  invoices: Invoice[];
  clients: { name: string; company: string; email: string }[];
  onAddInvoice: (newInvoice: Invoice) => void;
  onMarkInvoicePaid: (invoiceId: string) => void;
}

export default function InvoicesPage({ 
  invoices, 
  clients,
  onAddInvoice, 
  onMarkInvoicePaid 
}: InvoicesPageProps) {
  
  // UI States
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [filterStatus, setFilterStatus] = useState<Invoice['status'] | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Digital Signature Word-Based States
  const [recipientSignatureName, setRecipientSignatureName] = useState('');
  const [issuerSignatureName, setIssuerSignatureName] = useState('');

  // Auto-initialize signature values when selecting a different invoice
  useEffect(() => {
    if (selectedInvoice) {
      // Initial defaults: recipient signature can be blank or client name
      setRecipientSignatureName('');
      
      // Auto-retrieve issuer signee name from local session or fallback politely
      const savedSession = localStorage.getItem('zyven_current_session');
      let defaultIssuer = 'Systems Operator';
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          if (parsed && parsed.name) {
            defaultIssuer = parsed.name;
          }
        } catch (e) {
          // ignore
        }
      }
      setIssuerSignatureName(defaultIssuer);
    } else {
      setRecipientSignatureName('');
      setIssuerSignatureName('');
    }
  }, [selectedInvoice]);

  // Add Form Inputs
  const [formData, setFormData] = useState({
    clientIndex: '',
    dueDate: '',
    itemDesc: '',
    itemRate: '',
    itemQty: ''
  });

  // KPI calculations
  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((acc, i) => acc + i.total, 0);
  const totalPending = invoices.filter(i => i.status === 'pending').reduce((acc, i) => acc + i.total, 0);
  const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((acc, i) => acc + i.total, 0);

  const filteredInvoices = invoices.filter(i => filterStatus === 'all' || i.status === filterStatus);

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.1)]';
      case 'pending':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'overdue':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'draft':
        return 'bg-slate-800 text-slate-400 border border-white/5';
    }
  };

  const handleOpenPreview = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
  };

  const handleMarkAsPaidClick = (invoiceId: string) => {
    onMarkInvoicePaid(invoiceId);
    if (selectedInvoice && selectedInvoice.id === invoiceId) {
      setSelectedInvoice({
        ...selectedInvoice,
        status: 'paid'
      });
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idx = Number(formData.clientIndex);
    if (isNaN(idx) || !formData.dueDate || !formData.itemDesc) return;

    const chosenClient = clients[idx];
    const rate = Number(formData.itemRate) || 1200;
    const qty = Number(formData.itemQty) || 1;
    const computedTotal = rate * qty;

    const newInvoice: Invoice = {
      id: 'inv_' + Date.now(),
      number: 'INV-2026-0' + (invoices.length + 1),
      clientName: chosenClient.name,
      clientCompany: chosenClient.company,
      clientEmail: chosenClient.email,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: formData.dueDate,
      status: 'pending',
      total: computedTotal,
      items: [
        {
          description: formData.itemDesc,
          rate,
          quantity: qty,
          amount: computedTotal
        }
      ]
    };

    onAddInvoice(newInvoice);
    setIsAddModalOpen(false);

    // Reset Form
    setFormData({
      clientIndex: '',
      dueDate: '',
      itemDesc: '',
      itemRate: '',
      itemQty: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Header sections */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-indigo-100 to-amber-250 bg-clip-text text-transparent">
            Invoicing Ledger
          </h2>
          <p className="text-sm text-slate-400">
            Generate billable receipts, manage outgoing invoices and request immediate wire clearing
          </p>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(99,102,241,0.3)] hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Invoice</span>
        </button>
      </div>

      {/* KPI Overview Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="invoice-value-widgets">
        {/* Paid Widget */}
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-emerald-500/5 to-transparent p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute right-4 bottom-4 text-emerald-500/10 pointer-events-none">
            <Check className="w-16 h-16" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 rounded-full px-2.5 py-0.5 inline-block">Paid Total</span>
            <h3 className="text-2xl font-bold font-sans text-white tracking-tight mt-3">${totalPaid.toLocaleString()}</h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Cleared into standard corporate account.</p>
        </div>

        {/* Pending Widget */}
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-amber-500/5 to-transparent p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute right-4 bottom-4 text-amber-500/10 pointer-events-none">
            <Send className="w-16 h-16" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 rounded-full px-2.5 py-0.5 inline-block">Outstanding</span>
            <h3 className="text-2xl font-bold font-sans text-white tracking-tight mt-3">${totalPending.toLocaleString()}</h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Currently awaiting client wire clearances.</p>
        </div>

        {/* Overdue Widget */}
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-rose-500/5 to-transparent p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute right-4 bottom-4 text-rose-500/10 pointer-events-none">
            <AlertCircle className="w-16 h-16" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 rounded-full px-2.5 py-0.5 inline-block">Default Overdue</span>
            <h3 className="text-2xl font-bold font-sans text-white tracking-tight mt-3">${totalOverdue.toLocaleString()}</h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Triggers automatic email reminders daily.</p>
        </div>
      </div>

      {/* Invoice Filter Controls */}
      <div className="flex flex-wrap gap-1.5 bg-slate-900/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        {(['all', 'paid', 'pending', 'overdue', 'draft'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`text-xs px-4 py-2 rounded-xl border font-semibold capitalize transition-all ${
              filterStatus === status 
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300' 
                : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* LEDGER LIST VIEW */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/20 backdrop-blur-xl" id="invoices-list-table">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-xs uppercase font-mono tracking-wider text-slate-400 font-semibold">
              <th className="p-4">Invoice ID</th>
              <th className="p-4">Linked Account / Recipient</th>
              <th className="p-4">Release Date</th>
              <th className="p-4">Critical Deadline</th>
              <th className="p-4">Amount Total</th>
              <th className="p-4">State</th>
              <th className="p-4 text-right">Preview</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {filteredInvoices.map((inv) => (
              <tr 
                key={inv.id}
                onClick={() => handleOpenPreview(inv)}
                className="hover:bg-white/[0.02] transition-colors cursor-pointer group"
              >
                <td className="p-4 font-mono font-semibold text-indigo-300">{inv.number}</td>
                <td className="p-4 font-sans">
                  <div className="font-semibold text-white">{inv.clientCompany}</div>
                  <div className="text-xs text-slate-400">{inv.clientName}</div>
                </td>
                <td className="p-4 font-mono text-xs text-slate-400">{inv.issueDate}</td>
                <td className="p-4 font-mono text-xs text-slate-400">{inv.dueDate}</td>
                <td className="p-4 font-mono font-semibold text-white">${inv.total.toLocaleString()}</td>
                <td className="p-4">
                  <span className={`text-[10px] font-mono tracking-wide uppercase px-2.5 py-1 rounded-md ${getStatusBadge(inv.status)}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1.5">
                    {inv.status !== 'paid' && (
                      <button 
                        onClick={() => handleMarkAsPaidClick(inv.id)}
                        className="p-1.5 rounded-lg border border-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15"
                        title="Mark paid instantly"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button 
                      onClick={() => handleOpenPreview(inv)}
                      className="p-1.5 rounded-lg border border-white/5 text-slate-300 hover:text-white"
                      title="Open full sheet preview"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => generateInvoicePDF(inv)}
                      className="p-1.5 rounded-lg border border-white/5 text-indigo-400 hover:bg-indigo-500/15 hover:text-indigo-300"
                      title="Download PDF statement"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Sheet Preview Overlay */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="invoice-detail-pdf-modal">
          <div className="relative w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl overflow-y-auto max-h-[90vh] flex flex-col justify-between">
            
            {/* Header control buttons */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-mono text-slate-400">Statement Preview Mode</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => generateInvoicePDF(selectedInvoice, recipientSignatureName, issuerSignatureName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white text-xs hover:brightness-110 active:scale-95 transition-all font-semibold shadow-[0_2px_10px_rgba(99,102,241,0.25)]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-slate-300 text-xs hover:bg-white/10"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Core Invoice PDF Graphic */}
            <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 md:p-8 space-y-8 font-sans text-xs relative">
              {/* Draft marker watermarks */}
              {selectedInvoice.status === 'draft' && (
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] select-none pointer-events-none transform -rotate-12">
                  <span className="text-7xl font-sans font-bold">DRAFT STATEMENT</span>
                </div>
              )}

              {/* Top Banner and Brand */}
              <div className="flex flex-col md:flex-row md:justify-between items-start gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-white text-lg font-bold">
                    <div className="w-6 h-6 rounded bg-gradient-to-r from-indigo-500 to-amber-500 flex items-center justify-center shrink-0 text-xs text-white">Z</div>
                    <span className="font-sans font-bold tracking-tight">Zyven CRM SaaS</span>
                  </div>
                  <p className="text-slate-400 text-[10px]">100 Premium Pine Avenue, Suite 400<br/>San Francisco, CA 94111, USA</p>
                </div>

                <div className="text-right space-y-1 md:self-end">
                  <h4 className="text-xl font-bold font-mono text-white tracking-widest">{selectedInvoice.number}</h4>
                  <p className="text-slate-400 text-[10px]">Tax ID: US-8123049184<br/>Issue: {selectedInvoice.issueDate}</p>
                </div>
              </div>

              {/* Billing parties columns */}
              <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/10">
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase block">ISSUED TO</span>
                  <div className="font-bold text-white text-sm">{selectedInvoice.clientName}</div>
                  <div className="text-slate-300 font-medium">{selectedInvoice.clientCompany}</div>
                  <div className="text-slate-400 text-[10px]">{selectedInvoice.clientEmail}</div>
                </div>

                <div className="space-y-1.5 text-right">
                  <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase block">PAYMENT ADVISORY</span>
                  <div className="text-white font-mono">DUE RECIPIENT: {selectedInvoice.dueDate}</div>
                  <div>
                    <span className={`inline-block font-mono uppercase font-bold text-[9px] tracking-wide px-2 py-0.5 rounded ${getStatusBadge(selectedInvoice.status)}`}>
                      {selectedInvoice.status}
                    </span>
                  </div>
                  <div className="text-slate-400 text-[10px]">Wire Instructions: Silicon Valley Bank</div>
                </div>
              </div>

              {/* Statement List Items Table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 pb-2 text-[10px] font-mono tracking-wider text-slate-500 uppercase border-b border-white/5">
                  <div className="col-span-6 text-left">ITEM SERVICES DESCRIPTION</div>
                  <div className="col-span-2 text-right">HOURS / QTY</div>
                  <div className="col-span-2 text-right">BILLING RATE</div>
                  <div className="col-span-2 text-right">SUBTOTAL</div>
                </div>

                <div className="divide-y divide-white/5">
                  {selectedInvoice.items && selectedInvoice.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 py-3 text-white font-medium">
                      <div className="col-span-6 text-left">{item.description}</div>
                      <div className="col-span-2 text-right font-mono text-slate-300">{item.quantity}</div>
                      <div className="col-span-2 text-right font-mono text-slate-300">${item.rate.toLocaleString()}</div>
                      <div className="col-span-2 text-right font-mono text-indigo-300">${item.amount.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Calculated Pricing Summary */}
              <div className="flex flex-col items-end gap-2.5 pt-4 border-t border-white/10 font-mono">
                <div className="flex justify-between w-64 text-slate-400">
                  <span>Subtotal Allocation:</span>
                  <span>${selectedInvoice.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-64 text-slate-400">
                  <span>State Tax Surcharge (10%):</span>
                  <span>${(selectedInvoice.total * 0.1).toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-64 text-slate-300 font-semibold border-b border-white/5 pb-2">
                  <span>Authorized Fee Offset:</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between w-64 text-white font-bold text-base bg-indigo-505 bg-indigo-500/10 border border-indigo-500/30 p-2 rounded-lg">
                  <span>TOTAL DUE USD:</span>
                  <span>${(selectedInvoice.total * 1.1).toLocaleString()}</span>
                </div>
              </div>

              {/* Elegant dual digital word signatures input areas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/10 font-sans">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Authorized Recipient Signee</span>
                    {recipientSignatureName && (
                      <button 
                        type="button"
                        onClick={() => setRecipientSignatureName('')}
                        className="text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="h-20 border border-dashed border-white/10 rounded-xl bg-slate-950/40 p-2.5 flex flex-col justify-between group transition-all focus-within:border-indigo-500/50">
                    <input 
                      type="text"
                      value={recipientSignatureName}
                      onChange={(e) => setRecipientSignatureName(e.target.value)}
                      placeholder="Type Representative Name..."
                      className="bg-transparent text-slate-200 text-xs focus:outline-none w-full border-b border-white/5 pb-1 placeholder:text-slate-600 font-medium"
                    />
                    <div className="font-serif italic text-sm tracking-widest text-indigo-400 text-center select-none truncate py-0.5">
                      {recipientSignatureName ? recipientSignatureName.trim() : <span className="text-slate-600 text-[9px] font-mono not-italic uppercase tracking-normal">Digitally Signed on Receipt</span>}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Authorized Issuer Representative</span>
                    {issuerSignatureName && (
                      <button 
                        type="button"
                        onClick={() => setIssuerSignatureName('')}
                        className="text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="h-20 border border-dashed border-white/10 rounded-xl bg-slate-950/40 p-2.5 flex flex-col justify-between group transition-all focus-within:border-indigo-500/50">
                    <input 
                      type="text"
                      value={issuerSignatureName}
                      onChange={(e) => setIssuerSignatureName(e.target.value)}
                      placeholder="Type Issuer Name..."
                      className="bg-transparent text-slate-200 text-xs focus:outline-none w-full border-b border-white/5 pb-1 placeholder:text-slate-600 font-medium"
                    />
                    <div className="font-serif italic text-sm tracking-widest text-indigo-400 text-center select-none truncate py-0.5">
                      {issuerSignatureName ? issuerSignatureName.trim() : <span className="text-slate-600 text-[9px] font-mono not-italic uppercase tracking-normal">Secured Electronic Ledger Stamp</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick actionable mark-as-paid form */}
            {selectedInvoice.status !== 'paid' && (
              <div className="mt-6 flex justify-end gap-3 z-10 font-sans">
                <button 
                  onClick={() => handleMarkAsPaidClick(selectedInvoice.id)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-bold hover:brightness-115 active:scale-95 transition-all shadow-[0_4px_15px_rgba(16,185,129,0.2)]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark Paid: Clear Outstanding Invoice Wire</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Add custom invoice */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-invoice-overlay-modal">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden text-xs">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Draft New Statement</h3>
                <p className="text-xs text-slate-400 mt-1">Generate a pending client-repayable service invoice.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold font-sans">Select Associated Client Partner</label>
                <select 
                  required
                  value={formData.clientIndex}
                  onChange={(e) => setFormData({ ...formData, clientIndex: e.target.value })}
                  className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Select client company...</option>
                  {clients.map((c, i) => (
                    <option key={i} value={i}>{c.company} — Contact: {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Service Description Description</label>
                <input 
                  type="text"
                  required
                  value={formData.itemDesc}
                  onChange={(e) => setFormData({ ...formData, itemDesc: e.target.value })}
                  placeholder="Enterprise Website Development & Brand Guidelines Delivery"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Unit Quantity / Hours</label>
                  <input 
                    type="number"
                    required
                    value={formData.itemQty}
                    onChange={(e) => setFormData({ ...formData, itemQty: e.target.value })}
                    placeholder="1"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Base Day Rate / Fee ($)</label>
                  <input 
                    type="number"
                    required
                    value={formData.itemRate}
                    onChange={(e) => setFormData({ ...formData, itemRate: e.target.value })}
                    placeholder="7500"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Payment Due Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-500 text-slate-300"
                  />
                </div>
              </div>

              {/* Estimate calculation indicator */}
              <div className="bg-white/[0.02] border border-white/5 p-3.5 rounded-xl font-mono text-center">
                <span className="text-[10px] text-slate-500 uppercase font-sans">Estimated Draft Net Price</span>
                <p className="text-lg font-bold text-white mt-1">
                  ${((Number(formData.itemQty) || 1) * (Number(formData.itemRate) || 0) * 1.1).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="text-xs text-slate-500 font-sans block mt-0.5">(Includes 10% structural State Tax surcharge)</span>
                </p>
              </div>

              <div className="pt-4 flex justify-end gap-3 text-xs font-sans">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 hover:bg-white/5 text-slate-300 rounded-xl font-medium border border-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-amber-500 text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]"
                >
                  Confirm Statement Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
