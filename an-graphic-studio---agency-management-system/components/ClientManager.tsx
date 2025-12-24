
import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  FileDown, 
  Trash2, 
  AlertCircle,
  Users,
  TrendingUp,
  Banknote,
  MoreVertical,
  ChevronRight,
  Mail,
  Calendar,
  Layers,
  Filter,
  ArrowUpRight,
  Hash,
  ShieldCheck,
  MousePointer2,
  Phone,
  ArrowRight
} from 'lucide-react';
import { Client, ClientStatus } from '../types';
import { addClient, deleteClient } from '../services/firebase';
import { generateClientPDF } from '../services/pdfGenerator';

interface ClientManagerProps { clients: Client[]; }

const ClientManager: React.FC<ClientManagerProps> = ({ clients }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '', contact: '', service: '', price: 0,
    status: ClientStatus.LEAD, reasonNotOrdering: '',
    followUpDate: '', deadline: ''
  });

  const sectionStats = useMemo(() => {
    const totalValue = clients.reduce((sum, c) => sum + (c.price || 0), 0);
    const hotLeads = clients.filter(c => c.status === ClientStatus.LEAD).length;
    const activeOrders = clients.filter(c => c.status === ClientStatus.ORDERED).length;
    const conversion = clients.length > 0 ? (clients.filter(c => c.status === ClientStatus.COMPLETED).length / clients.length) * 100 : 0;
    return { totalValue, hotLeads, activeOrders, conversion };
  }, [clients]);

  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.contact.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All' || c.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addClient(formData);
    setFormData({ status: ClientStatus.LEAD, name: '', contact: '', service: '', price: 0 });
    setIsModalOpen(false);
  };

  const getStatusStyle = (status: ClientStatus) => {
    switch(status) {
      case ClientStatus.COMPLETED: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case ClientStatus.LEAD: return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case ClientStatus.ORDERED: return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case ClientStatus.CANCELLED: return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-24">
      {/* Elite Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 bg-[#141414] p-16 rounded-[4.5rem] border border-white/5 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.7)] relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none"></div>
        <div className="absolute top-0 right-0 p-20 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Users size={400} strokeWidth={1} />
        </div>
        
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-8">
            <div className="p-6 bg-indigo-600/15 rounded-[2.5rem] border border-indigo-500/30 shadow-[0_0_40px_rgba(79,70,229,0.15)]">
              <ShieldCheck size={56} className="text-indigo-500" />
            </div>
            <div>
              <h2 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
                Vault <span className="text-indigo-500">Matrix</span>
              </h2>
              <p className="text-slate-600 font-black tracking-[0.5em] text-[12px] uppercase mt-4 ml-1 flex items-center gap-3">
                <div className="w-8 h-[1px] bg-slate-800"></div> Managed Agency Intelligence
              </p>
            </div>
          </div>
        </div>
        
        <div className="relative z-10 flex flex-wrap items-center gap-8">
            <div className="relative group/search">
                <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within/search:text-indigo-400 transition-colors" size={28} />
                <input 
                    type="text" 
                    placeholder="Search Global Archives..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-black/60 border border-white/10 rounded-[3rem] py-8 pl-20 pr-12 text-lg focus:outline-none focus:border-indigo-500/50 transition-all w-full sm:w-[450px] font-bold text-white shadow-inner placeholder:text-slate-800 focus:ring-4 focus:ring-indigo-500/5"
                />
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="group flex items-center gap-6 bg-white text-black px-16 py-8 rounded-[3rem] font-black text-lg uppercase tracking-[0.1em] transition-all hover:bg-indigo-600 hover:text-white shadow-[0_30px_60px_rgba(255,255,255,0.05)] active:scale-95 whitespace-nowrap"
            >
                <Plus size={28} strokeWidth={3} className="group-hover:rotate-180 transition-transform duration-500" />
                New Asset
            </button>
        </div>
      </div>

      {/* High-Contrast Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <MiniStat label="Global Asset Valuation" value={`৳${sectionStats.totalValue.toLocaleString()}`} icon={<Banknote size={28} />} accent="indigo" />
        <MiniStat label="Intelligence Leads" value={sectionStats.hotLeads.toString()} icon={<TrendingUp size={28} />} accent="purple" />
        <MiniStat label="Operational Streams" value={sectionStats.activeOrders.toString()} icon={<Layers size={28} />} accent="amber" />
        <MiniStat label="Success Vector" value={`${Math.round(sectionStats.conversion)}%`} icon={<ArrowUpRight size={28} />} accent="emerald" />
      </div>

      {/* Phase Filters */}
      <div className="flex items-center gap-8 bg-[#1a1a1a] p-6 rounded-[3.5rem] border border-white/5 w-fit shadow-2xl">
        <div className="flex items-center gap-4 px-8 text-slate-500 border-r border-white/10">
            <Filter size={20} />
            <span className="text-[11px] font-black uppercase tracking-[0.6em]">Filter Matrix</span>
        </div>
        <div className="flex gap-4">
            {['All', ...Object.values(ClientStatus)].map(s => (
                <button 
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={`px-12 py-5 rounded-[2rem] text-[12px] font-black uppercase tracking-[0.3em] transition-all ${
                        filterStatus === s 
                        ? 'bg-indigo-600 text-white shadow-[0_15px_30px_rgba(79,70,229,0.3)]' 
                        : 'text-slate-600 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                >
                    {s}
                </button>
            ))}
        </div>
      </div>

      {/* The Intelligence Matrix (List) */}
      <div className="grid grid-cols-1 gap-12">
        {filteredClients.length > 0 ? (
          filteredClients.map((client, idx) => (
            <div 
              key={client.id}
              onContextMenu={(e) => { e.preventDefault(); generateClientPDF(client); }}
              className="group relative bg-[#181818] border border-white/5 rounded-[4.5rem] p-16 shadow-[0_40px_80px_rgba(0,0,0,0.4)] transition-all duration-700 hover:border-indigo-500/40 hover:-translate-y-3 flex flex-col xl:flex-row xl:items-center gap-16 overflow-hidden cursor-default"
            >
              {/* Massive Index Shadow */}
              <div className="absolute -top-16 -left-16 text-[250px] font-black text-white/[0.015] pointer-events-none group-hover:text-indigo-500/[0.04] transition-all duration-1000 select-none italic">
                {String(idx + 1).padStart(2, '0')}
              </div>

              {/* Status & Export Tooltip */}
              <div className="absolute top-10 right-16 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                 <div className="flex items-center gap-3 px-6 py-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-full">
                    <MousePointer2 size={14} className="text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Right-click for Dossier PDF</span>
                 </div>
              </div>

              {/* Identity & Profile: 300% Larger Visuals */}
              <div className="flex items-center gap-12 xl:w-[35%] relative z-10">
                <div className="w-32 h-32 rounded-[3.5rem] bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white font-black text-5xl shadow-[0_25px_50px_rgba(79,70,229,0.3)] group-hover:scale-105 transition-all duration-1000 group-hover:rotate-3 border border-white/10">
                  {getInitials(client.name)}
                </div>
                <div className="space-y-4">
                  <h4 className="text-5xl font-black tracking-tighter text-white group-hover:text-indigo-400 transition-colors duration-500 uppercase italic leading-none">{client.name}</h4>
                  <div className="flex flex-col gap-3">
                    <span className="flex items-center gap-4 text-2xl font-bold text-slate-500 font-mono tracking-tight group-hover:text-slate-300 transition-colors">
                        <div className="p-2 bg-indigo-500/10 rounded-xl"><Mail size={22} className="text-indigo-500" /></div>
                        {client.contact}
                    </span>
                  </div>
                </div>
              </div>

              {/* Service Directive */}
              <div className="flex flex-col justify-center xl:w-[20%] xl:px-14 xl:border-l border-white/10 relative z-10">
                <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.6em] mb-5">Objective Unit</p>
                <div className="text-2xl font-black text-white flex items-center gap-5 uppercase italic tracking-tighter group-hover:translate-x-2 transition-transform duration-500">
                    <div className="p-4 bg-black/40 rounded-2xl text-indigo-500 border border-white/10 shadow-inner">
                        <Hash size={24} strokeWidth={3} />
                    </div>
                    {client.service}
                </div>
              </div>

              {/* VALUATION: THE CORE DATA - EXTREMELY VISIBLE */}
              <div className="flex items-center justify-between xl:justify-around flex-1 xl:border-l border-white/10 xl:px-14 relative z-10">
                <div className="text-left xl:text-center space-y-3">
                    <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.6em]">Matrix Value</p>
                    <p className="text-8xl font-black text-white tabular-nums tracking-tighter flex items-baseline gap-3 group-hover:text-emerald-400 transition-all duration-700 group-hover:scale-105 transform origin-left xl:origin-center">
                      <span className="text-3xl text-slate-800 font-bold mb-1 group-hover:text-emerald-800 transition-colors">৳</span>
                      {client.price.toLocaleString()}
                    </p>
                </div>
                
                <div className="flex flex-col items-end xl:items-center gap-5">
                    <span className={`px-12 py-4 rounded-[2rem] text-[12px] font-black uppercase tracking-[0.4em] border shadow-2xl transition-all group-hover:scale-105 ${getStatusStyle(client.status)}`}>
                        {client.status}
                    </span>
                    {(client.deadline || client.followUpDate) && (
                        <div className="flex items-center gap-4 text-[11px] font-black text-slate-500 bg-black/50 px-8 py-4 rounded-[1.5rem] border border-white/5 uppercase tracking-[0.2em] shadow-inner">
                            <Calendar size={18} className="text-indigo-500" /> 
                            {client.deadline || client.followUpDate}
                        </div>
                    )}
                </div>
              </div>

              {/* Global Terminal Actions */}
              <div className="flex items-center justify-end gap-6 xl:w-72 xl:border-l border-white/10 xl:pl-14 relative z-10">
                <button 
                  onClick={() => generateClientPDF(client)}
                  className="p-7 bg-black/50 hover:bg-white border border-white/10 rounded-[2.5rem] text-slate-700 hover:text-black transition-all active:scale-90 shadow-2xl group/btn"
                  title="Export Dossier"
                >
                  <FileDown size={40} className="group-hover/btn:scale-110 transition-transform" />
                </button>
                <button 
                  onClick={() => { if(confirm(`Purge asset records for ${client.name}?`)) deleteClient(client.id); }}
                  className="p-7 bg-black/50 hover:bg-rose-600 border border-white/10 rounded-[2.5rem] text-slate-700 hover:text-white transition-all active:scale-90 shadow-2xl group/btn"
                  title="Purge Protocol"
                >
                  <Trash2 size={40} className="group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>

              {/* Neon Ambient Background */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/[0.05] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            </div>
          ))
        ) : (
          <div className="py-80 flex flex-col items-center justify-center bg-[#151515] rounded-[6rem] border border-dashed border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-white/[0.03] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"></div>
            <div className="w-56 h-56 bg-black/60 rounded-full flex items-center justify-center mb-16 border border-white/10 shadow-[0_0_120px_rgba(79,70,229,0.15)] relative z-10">
              <AlertCircle size={84} className="text-slate-800" strokeWidth={1} />
            </div>
            <h3 className="text-6xl font-black text-slate-800 tracking-tighter uppercase italic relative z-10">Neural Deadzone</h3>
            <p className="text-slate-700 text-[12px] mt-8 max-w-sm text-center font-black tracking-[0.5em] uppercase relative z-10">No signals detected. Matrix sterilized. Awaiting asset ingestion.</p>
          </div>
        )}
      </div>

      {/* Sync Status Badge */}
      <div className="flex justify-center">
        <div className="px-14 py-6 bg-[#141414] border border-white/10 rounded-full flex items-center gap-8 shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
            <div className="flex gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/20"></div>
            </div>
            <p className="text-[12px] font-black text-slate-600 uppercase tracking-[0.8em] ml-2">
                Live Neural Feed: Encrypted & Optimized
            </p>
        </div>
      </div>

      {/* Strategic Entry Console (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/98 backdrop-blur-3xl z-[100] flex items-center justify-center p-12 overflow-y-auto">
          <div className="bg-[#101010] w-full max-w-6xl rounded-[6rem] border border-white/10 shadow-[0_0_250px_rgba(0,0,0,1)] animate-in zoom-in-95 duration-700 overflow-hidden relative my-auto">
            <div className="absolute top-20 right-20">
                 <button onClick={() => setIsModalOpen(false)} className="bg-white/5 hover:bg-rose-600/30 p-8 rounded-[3rem] text-slate-600 hover:text-white transition-all active:scale-90 border border-white/10">
                    <Plus size={48} className="rotate-45" />
                 </button>
            </div>

            <div className="p-32">
              <div className="mb-24 text-center space-y-8">
                <div className="inline-flex p-8 bg-indigo-600/10 rounded-[3.5rem] border border-indigo-500/30 text-indigo-500 mb-6 shadow-2xl">
                    <Users size={64} strokeWidth={2.5} />
                </div>
                <h3 className="text-8xl font-black tracking-tighter text-white uppercase italic leading-none">Incorporate <span className="text-indigo-500">Asset</span></h3>
                <p className="text-indigo-500/60 text-[14px] uppercase tracking-[1em] font-black">Strategic Metadata Ingestion Pipeline</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                    <FormInput label="Designation Designation" value={formData.name || ''} onChange={val => setFormData({...formData, name: val})} placeholder="e.g. Apex Global HQ" required />
                    <FormInput label="Primary Comms Link" value={formData.contact || ''} onChange={val => setFormData({...formData, contact: val})} placeholder="Phone / Email / Handle" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                    <FormInput label="Operational Service" value={formData.service || ''} onChange={val => setFormData({...formData, service: val})} placeholder="e.g. Visual Architecture" required />
                    <FormInput label="Project Valuation (৳)" type="number" value={formData.price?.toString() || ''} onChange={val => setFormData({...formData, price: Number(val)})} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                  <div className="space-y-8">
                    <label className="text-[12px] text-slate-700 uppercase font-black tracking-[0.6em] ml-8">Lifecycle Phase</label>
                    <div className="relative">
                        <select 
                            className="w-full bg-black/60 border border-white/10 rounded-[2.5rem] p-10 text-lg font-black focus:outline-none focus:border-indigo-500 appearance-none shadow-inner transition-all text-white uppercase tracking-[0.2em]"
                            value={formData.status}
                            onChange={e => setFormData({...formData, status: e.target.value as ClientStatus})}
                        >
                            {Object.values(ClientStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronRight className="absolute right-12 top-1/2 -translate-y-1/2 rotate-90 text-slate-800 pointer-events-none" size={32} />
                    </div>
                  </div>
                  {formData.status === ClientStatus.ORDERED ? (
                    <FormInput label="Completion ETA" type="date" value={formData.deadline || ''} onChange={val => setFormData({...formData, deadline: val})} />
                  ) : formData.status === ClientStatus.LEAD ? (
                    <FormInput label="Re-engagement Date" type="date" value={formData.followUpDate || ''} onChange={val => setFormData({...formData, followUpDate: val})} />
                  ) : <div className="hidden md:block"></div>}
                </div>

                <div className="pt-16">
                  <button type="submit" className="w-full bg-white hover:bg-indigo-600 text-black hover:text-white font-black text-4xl py-12 rounded-[4rem] transition-all shadow-[0_50px_100px_rgba(0,0,0,0.8)] active:scale-[0.98] uppercase tracking-[0.5em] flex items-center justify-center gap-10 group/commit">
                    <ShieldCheck size={56} strokeWidth={3} className="group-hover/commit:scale-110 transition-transform duration-500" /> Commit to Vault
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MiniStat: React.FC<{ label: string, value: string, icon: React.ReactNode, accent: string }> = ({ label, value, icon, accent }) => {
    const accents: any = {
        emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
        purple: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
        amber: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
        indigo: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5',
    };
    return (
        <div className={`border rounded-[3.5rem] p-12 glass flex items-center justify-between group hover:scale-[1.05] transition-all shadow-2xl relative overflow-hidden ${accents[accent]}`}>
            <div className="space-y-4 relative z-10">
                <p className="text-[11px] font-black text-slate-700 uppercase tracking-[0.5em]">{label}</p>
                <p className="text-5xl font-black tracking-tighter tabular-nums italic">{value}</p>
            </div>
            <div className="bg-black/60 p-8 rounded-[2.5rem] text-slate-700 group-hover:text-white transition-all shadow-inner relative z-10 border border-white/5">
                {icon}
            </div>
            <div className={`absolute -right-6 -bottom-6 w-32 h-32 blur-[80px] opacity-10 group-hover:opacity-30 transition-opacity ${accent === 'emerald' ? 'bg-emerald-500' : accent === 'purple' ? 'bg-purple-500' : accent === 'amber' ? 'bg-amber-500' : 'bg-indigo-500'}`}></div>
        </div>
    );
};

const FormInput: React.FC<{ label: string, value: string, onChange: (val: string) => void, type?: string, placeholder?: string, required?: boolean }> = ({ label, value, onChange, type = 'text', placeholder, required }) => (
    <div className="space-y-8">
        <label className="text-[12px] text-slate-700 uppercase font-black tracking-[0.6em] ml-8">{label}</label>
        <input 
            type={type}
            required={required}
            placeholder={placeholder}
            className="w-full bg-black/50 border border-white/10 rounded-[3rem] p-10 text-xl font-black focus:outline-none focus:border-indigo-500 shadow-inner transition-all placeholder:text-slate-900 text-white focus:ring-4 focus:ring-indigo-500/5"
            value={value}
            onChange={e => onChange(e.target.value)}
        />
    </div>
);

export default ClientManager;
