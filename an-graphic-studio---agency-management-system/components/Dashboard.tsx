
import React, { useMemo, useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as ReTooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { Client, ClientStatus } from '../types';
import { 
  TrendingUp, 
  Briefcase, 
  CalendarClock, 
  BrainCircuit, 
  Loader2, 
  ShieldCheck,
  Zap,
  Globe,
  ArrowUpRight,
  Target,
  Activity,
  ChevronRight,
  Sparkles,
  ZapOff,
  Database
} from 'lucide-react';
import { AIService } from '../services/aiService';
import { getAllClients } from '../services/firebase';
import { generateAuditPDF } from '../services/pdfGenerator';

interface DashboardProps {
  clients: Client[];
}

const Dashboard: React.FC<DashboardProps> = ({ clients }) => {
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  const stats = useMemo(() => {
    const totalRevenue = clients
      .filter(c => c.status === ClientStatus.ORDERED || c.status === ClientStatus.COMPLETED)
      .reduce((sum, c) => sum + (c.price || 0), 0);
    
    const leads = clients.filter(c => c.status === ClientStatus.LEAD).length;
    const activeOrders = clients.filter(c => c.status === ClientStatus.ORDERED).length;
    
    const today = new Date().toISOString().split('T')[0];
    const followUpsDue = clients.filter(c => 
      c.status === ClientStatus.LEAD && 
      c.followUpDate && 
      c.followUpDate <= today
    ).length;

    const dates = clients.map(c => c.createdAt).sort((a, b) => a - b);
    const dateRange = {
      from: dates.length > 0 ? new Date(dates[0]).toLocaleDateString() : 'N/A',
      to: dates.length > 0 ? new Date(dates[dates.length - 1]).toLocaleDateString() : 'N/A'
    };

    return { totalRevenue, leads, activeOrders, followUpsDue, dateRange };
  }, [clients]);

  const handleAudit = async () => {
    setIsAuditLoading(true);
    try {
      const allClientsData = await getAllClients();
      const prompt = `Act as a Senior Corporate Audit Officer from a world-class consultancy firm. 
      Auditing: "An graphic studio" (Dhaka HQ).
      
      REPORT PROTOCOL:
      1. Structure: Executive Summary, Revenue Leakage Analysis, Risk Assessment, and Strategic Roadmap.
      2. BILINGUAL REQUIREMENT: Every heading and bullet point must be written in English AND followed by a professional Bengali translation (বাংলা অনুবাদ).
      3. Format the text for a high-end corporate PDF.
      4. Period Covered: ${stats.dateRange.from} to ${stats.dateRange.to}.
      
      Agency Data: ${JSON.stringify(allClientsData)}`;

      const response = await AIService.generate(prompt);
      if (response.error) {
        alert(`Audit Error: ${response.error}`);
      } else if (response.text) {
        generateAuditPDF(response.text, stats.dateRange);
      }
    } catch (error) {
      console.error("AI Audit failed:", error);
    } finally {
      setIsAuditLoading(false);
    }
  };

  const leadConversionData = useMemo(() => {
    const leads = clients.filter(c => c.status === ClientStatus.LEAD).length;
    const ordered = clients.filter(c => c.status === ClientStatus.ORDERED).length;
    const completed = clients.filter(c => c.status === ClientStatus.COMPLETED).length;
    return [
      { name: 'Leads', value: leads, color: '#7C3AED' },
      { name: 'Ordered', value: ordered, color: '#10B981' },
      { name: 'Completed', value: completed, color: '#3B82F6' },
    ].filter(d => d.value > 0);
  }, [clients]);

  const revenueData = useMemo(() => {
    const completedRev = clients
        .filter(c => c.status === ClientStatus.COMPLETED)
        .reduce((sum, c) => sum + (c.price || 0), 0);
    const activeRev = clients
        .filter(c => c.status === ClientStatus.ORDERED)
        .reduce((sum, c) => sum + (c.price || 0), 0);
    return [
      { name: 'Completed', value: completedRev, color: '#10B981' },
      { name: 'Active', value: activeRev, color: '#F59E0B' },
    ].filter(d => d.value > 0);
  }, [clients]);

  return (
    <div className="space-y-20 animate-in fade-in duration-1000 pb-24">
      {/* Neural Hub Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12 bg-[#121212] p-16 rounded-[5rem] border border-white/5 relative overflow-hidden shadow-[0_80px_160px_-40px_rgba(0,0,0,0.8)] group">
        <div className="absolute top-0 right-0 p-24 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Target size={450} strokeWidth={1} />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-6 mb-4">
            <div className="w-16 h-1 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_30px_#6366f1]"></div>
            <span className="text-[14px] font-black text-indigo-400 uppercase tracking-[0.6em]">Neural Command Center</span>
          </div>
          <h2 className="text-8xl font-black tracking-tighter text-white uppercase italic leading-none">Intelligence Hub</h2>
          <p className="text-slate-600 font-black tracking-[0.2em] mt-6 ml-1 flex items-center gap-4">
            <Database size={20} className="text-indigo-500/50" /> Live Matrix Performance Feed
          </p>
        </div>
        <div className="relative z-10 flex gap-8">
            <div className="bg-black/80 border border-white/10 px-12 py-8 rounded-[3rem] flex items-center gap-6 shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
                <Activity size={32} className="text-emerald-500 animate-pulse" />
                <div>
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-[0.5em] mb-1">Status</p>
                    <p className="text-[16px] font-black text-white uppercase tracking-widest">Optimized Handshake</p>
                </div>
            </div>
        </div>
      </header>

      {/* Strategic AI Deployment Zone */}
      <section className="relative group">
        <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 rounded-[6rem] blur-3xl opacity-10 group-hover:opacity-40 transition-all duration-1000"></div>
        <div className="relative bg-[#181818] border border-white/10 rounded-[5rem] p-20 shadow-[0_100px_200px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col lg:flex-row items-center gap-20">
            <div className="absolute top-0 right-0 p-24 opacity-[0.04] pointer-events-none group-hover:scale-125 transition-transform duration-1000">
                <BrainCircuit size={350} className="text-indigo-400" />
            </div>
            
            <div className="flex-1 space-y-12">
                <div className="inline-flex items-center gap-5 px-8 py-4 bg-indigo-600/15 rounded-full border border-indigo-500/30 shadow-2xl">
                    <Sparkles size={24} className="text-indigo-400 animate-pulse" />
                    <span className="text-[14px] font-black uppercase tracking-[0.5em] text-indigo-400">Strategic Audit Protocol Alpha</span>
                </div>
                <h3 className="text-7xl font-black text-white tracking-tighter uppercase italic leading-[0.85] text-balance">Generate Tactical <span className="text-indigo-500">Audit Dossier</span></h3>
                <div className="flex flex-wrap items-center gap-12">
                    <div className="flex items-center gap-5 text-[14px] text-slate-500 font-black uppercase tracking-[0.4em]">
                        <Globe size={20} className="text-indigo-500" /> EN / BN BILINGUAL OUTPUT
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                    <div className="text-[14px] text-slate-500 font-black uppercase tracking-[0.4em]">
                        CYCLE: {stats.dateRange.from} — {stats.dateRange.to}
                    </div>
                </div>
                <p className="text-slate-400 text-2xl leading-relaxed max-w-4xl font-medium border-l-8 border-indigo-500/20 pl-10">
                    Conduct an autonomous deep-dive into agency asset matrices. Identify revenue slippage, market engagement vectors, and strategic growth nodes through high-density neural computation.
                </p>
            </div>
            
            <button 
                onClick={handleAudit}
                disabled={isAuditLoading}
                className="group/btn relative w-full lg:w-auto px-20 py-12 bg-white text-black rounded-[3.5rem] font-black text-3xl uppercase tracking-[0.2em] transition-all shadow-[0_50px_100px_rgba(255,255,255,0.05)] active:scale-95 disabled:opacity-50 overflow-hidden"
            >
                <div className="relative z-10 flex items-center justify-center gap-8">
                    {isAuditLoading ? (
                        <Loader2 className="animate-spin" size={48} />
                    ) : (
                        <Zap className="fill-current" size={48} />
                    )}
                    <span>{isAuditLoading ? 'Analyzing...' : 'Execute Audit'}</span>
                </div>
                <div className="absolute inset-0 bg-indigo-600 translate-y-[100%] group-hover/btn:translate-y-0 transition-transform duration-700"></div>
                <div className="absolute inset-0 flex items-center justify-center gap-8 text-white opacity-0 group-hover/btn:opacity-100 transition-opacity duration-700 z-20">
                    <Zap size={48} fill="currentColor" />
                    <span>Deploy Now</span>
                </div>
            </button>
        </div>
      </section>

      {/* Strategic Performance Matrix Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        <StatCard 
          icon={<ArrowUpRight className="text-indigo-400" size={40} />} 
          label="Retention Velocity" 
          value={`${clients.length > 0 ? Math.round((clients.filter(c => c.status !== ClientStatus.LEAD).length / clients.length) * 100) : 0}%`}
          trend="Strategic Momentum"
          variant="indigo"
        />
        <StatCard 
          icon={<Target className="text-emerald-400" size={40} />} 
          label="Global Valuation" 
          value={`৳${stats.totalRevenue.toLocaleString()}`}
          trend="Secured Assets"
          variant="emerald"
        />
        <StatCard 
          icon={<Briefcase className="text-amber-400" size={40} />} 
          label="Active Directives" 
          value={stats.activeOrders.toString()}
          trend="Units in Production"
          variant="amber"
        />
        <StatCard 
          icon={<CalendarClock className="text-rose-400" size={40} />} 
          label="Priority Alerts" 
          value={stats.followUpsDue.toString()}
          trend="Immediate Engagement"
          variant="rose"
        />
      </div>

      {/* Intelligence Visualizers */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-16">
        <div className="bg-[#181818] p-16 rounded-[5rem] border border-white/5 shadow-2xl relative group overflow-hidden">
            <div className="flex items-center justify-between mb-16">
                <div className="space-y-4">
                    <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Pipeline Geometry</h3>
                    <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.6em]">Asset Distribution</p>
                </div>
                <div className="p-7 bg-indigo-600/10 rounded-[2.5rem] border border-indigo-500/20 shadow-inner">
                    <TrendingUp size={36} className="text-indigo-400" />
                </div>
            </div>
            <div className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%" minHeight={400}>
                    <PieChart>
                        <Pie
                            data={leadConversionData}
                            cx="50%"
                            cy="50%"
                            innerRadius={120}
                            outerRadius={160}
                            paddingAngle={12}
                            dataKey="value"
                            stroke="none"
                        >
                            {leadConversionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <ReTooltip 
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '2.5rem', padding: '25px', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}
                            itemStyle={{ fontWeight: '900', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '3px' }}
                        />
                        <Legend iconType="circle" verticalAlign="bottom" height={48} wrapperStyle={{ paddingTop: '40px', fontWeight: '900', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '3px' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-[#181818] p-16 rounded-[5rem] border border-white/5 shadow-2xl relative group overflow-hidden">
            <div className="flex items-center justify-between mb-16">
                <div className="space-y-4">
                    <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Valuation Vectors</h3>
                    <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.6em]">Financial Liquidity (৳)</p>
                </div>
                <div className="p-7 bg-emerald-600/10 rounded-[2.5rem] border border-emerald-500/20 shadow-inner">
                    <Sparkles size={36} className="text-emerald-400" />
                </div>
            </div>
            <div className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%" minHeight={400}>
                    <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="12 12" stroke="#ffffff03" vertical={false} />
                        <XAxis dataKey="name" stroke="#333" fontSize={11} fontWeight="900" tickLine={false} axisLine={false} textAnchor="middle" dy={15} />
                        <YAxis stroke="#333" fontSize={11} fontWeight="900" tickLine={false} axisLine={false} />
                        <ReTooltip 
                            cursor={{ fill: '#ffffff02' }}
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '2.5rem', padding: '25px' }}
                        />
                        <Bar dataKey="value" fill="#6366f1" radius={[25, 25, 0, 0]} barSize={80}>
                            {revenueData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string, trend: string, variant: string }> = ({ icon, label, value, trend, variant }) => {
    const colorClasses: any = {
        indigo: 'hover:border-indigo-500/50 hover:bg-indigo-500/5',
        emerald: 'hover:border-emerald-500/50 hover:bg-emerald-500/5',
        amber: 'hover:border-amber-500/50 hover:bg-amber-500/5',
        rose: 'hover:border-rose-500/50 hover:bg-rose-500/5',
    };

    return (
        <div className={`bg-[#181818] p-16 rounded-[4.5rem] border border-white/5 transition-all duration-700 group relative overflow-hidden shadow-2xl ${colorClasses[variant]}`}>
            <div className="flex justify-between items-start mb-12">
                <div className="p-7 bg-black/60 rounded-[3rem] group-hover:scale-110 transition-transform duration-700 shadow-inner border border-white/5">
                    {icon}
                </div>
                <ChevronRight size={24} className="text-slate-800 group-hover:text-white group-hover:translate-x-3 transition-all duration-500" />
            </div>
            <div className="space-y-4">
                <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.5em]">{label}</p>
                <h4 className="text-6xl font-black text-white tracking-tighter tabular-nums italic group-hover:translate-x-3 transition-transform duration-700 leading-none">{value}</h4>
            </div>
            <div className="mt-12 pt-10 border-t border-white/5 flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${variant === 'indigo' ? 'bg-indigo-500' : variant === 'emerald' ? 'bg-emerald-500' : variant === 'amber' ? 'bg-amber-500' : 'bg-rose-500'} shadow-[0_0_15px_currentColor]`}></div>
                <p className="text-[11px] font-black text-slate-600 uppercase tracking-[0.3em]">{trend}</p>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent pointer-events-none"></div>
        </div>
    );
};

export default Dashboard;
