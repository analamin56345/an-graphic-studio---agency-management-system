
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  Settings as SettingsIcon, 
  Info,
  Layers,
  Activity,
  ShieldAlert,
  Terminal,
  Database,
  Cpu,
  Monitor
} from 'lucide-react';
import { NavigationTab, Client, Task, ClientStatus } from './types';
import Dashboard from './components/Dashboard';
import ClientManager from './components/ClientManager';
import TaskManager from './components/TaskManager';
import Settings from './components/Settings';
import { db, isFirebaseConfigured } from './services/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

const SEED_CLIENTS: Client[] = [
  { id: '1', name: 'Acme Corp', contact: 'john@acme.com', service: 'Logo Design', price: 1200, status: ClientStatus.ORDERED, deadline: '2025-06-01', createdAt: Date.now() },
  { id: '2', name: 'Spark Solutions', contact: 'spark@web.com', service: 'Brand Identity', price: 4500, status: ClientStatus.LEAD, followUpDate: '2025-05-20', createdAt: Date.now() - 10000 },
  { id: '3', name: 'Infinite Prints', contact: 'print@shop.com', service: 'Packaging', price: 2800, status: ClientStatus.COMPLETED, createdAt: Date.now() - 20000 }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.DASHBOARD);
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const qClients = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
      const unsubClients = onSnapshot(qClients, (snapshot) => {
        setClients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
        setLoading(false);
      });

      const qTasks = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
      const unsubTasks = onSnapshot(qTasks, (snapshot) => {
        setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
      });

      return () => {
        unsubClients();
        unsubTasks();
      };
    } else {
      const loadDemoData = () => {
        const localClients = localStorage.getItem('demo_clients');
        const localTasks = localStorage.getItem('demo_tasks');
        
        if (!localClients) {
          localStorage.setItem('demo_clients', JSON.stringify(SEED_CLIENTS));
          setClients(SEED_CLIENTS);
        } else {
          setClients(JSON.parse(localClients));
        }

        setTasks(localTasks ? JSON.parse(localTasks) : []);
        setLoading(false);
      };

      loadDemoData();
      window.addEventListener('storage_update', loadDemoData);
      return () => window.removeEventListener('storage_update', loadDemoData);
    }
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-full gap-12">
          <div className="relative w-32 h-32">
            <div className="absolute inset-0 border-[8px] border-indigo-500/10 rounded-full"></div>
            <div className="absolute inset-0 border-[8px] border-indigo-500 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_#6366f133]"></div>
          </div>
          <p className="text-[14px] font-black uppercase tracking-[1em] text-slate-800 animate-pulse">Establishing Neural Link</p>
        </div>
      );
    }

    switch (activeTab) {
      case NavigationTab.DASHBOARD:
        return <Dashboard clients={clients} />;
      case NavigationTab.CLIENTS:
        return <ClientManager clients={clients} />;
      case NavigationTab.TASKS:
        return <TaskManager tasks={tasks} />;
      case NavigationTab.SETTINGS:
        return <Settings />;
      default:
        return <Dashboard clients={clients} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#080808] text-gray-100 overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* Premium Sidebar */}
      <aside className="w-96 bg-[#0c0c0c] border-r border-white/5 flex flex-col shadow-[40px_0_120px_rgba(0,0,0,0.8)] z-50">
        <div className="p-16">
          <div className="flex items-center gap-6 mb-4">
            <div className="w-14 h-2 bg-indigo-500 rounded-full shadow-[0_0_15px_#6366f1]"></div>
            <span className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.6em]">System HQ</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-[0.8]">
            AN<br/><span className="text-indigo-500">STUDIO</span>
          </h1>
          <p className="text-[11px] text-slate-800 mt-10 uppercase font-black tracking-[0.5em] border-l-2 border-indigo-500/30 pl-6">Neural Agency Hub</p>
        </div>

        <nav className="flex-1 px-10 py-6 space-y-5">
          <NavItem 
            icon={<Monitor size={28} />} 
            label="Neural Hub" 
            active={activeTab === NavigationTab.DASHBOARD} 
            onClick={() => setActiveTab(NavigationTab.DASHBOARD)} 
          />
          <NavItem 
            icon={<Users size={28} />} 
            label="Vault Matrix" 
            active={activeTab === NavigationTab.CLIENTS} 
            onClick={() => setActiveTab(NavigationTab.CLIENTS)} 
          />
          <NavItem 
            icon={<Layers size={28} />} 
            label="Mission Control" 
            active={activeTab === NavigationTab.TASKS} 
            onClick={() => setActiveTab(NavigationTab.TASKS)} 
          />
          <NavItem 
            icon={<Cpu size={28} />} 
            label="System Core" 
            active={activeTab === NavigationTab.SETTINGS} 
            onClick={() => setActiveTab(NavigationTab.SETTINGS)} 
          />
        </nav>

        <div className="p-12 border-t border-white/5 space-y-10 bg-black/40">
            {!isFirebaseConfigured && (
                <div className="bg-amber-500/5 border border-amber-500/10 p-8 rounded-[2.5rem] flex items-start gap-6 glass">
                    <ShieldAlert size={24} className="text-amber-500 mt-1 shrink-0" />
                    <p className="text-[12px] text-amber-200/30 leading-relaxed font-bold uppercase tracking-widest">
                        Running <span className="text-amber-500 font-black">Sandboxed Mode</span>. Data persistence is local.
                    </p>
                </div>
            )}
            <div className="flex items-center gap-6 bg-white/5 p-6 rounded-[2.5rem] border border-white/5 shadow-inner">
                <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 flex items-center justify-center font-black text-2xl shadow-[0_15px_30px_rgba(79,70,229,0.4)] border border-white/10">
                    AG
                </div>
                <div className="flex-1">
                    <p className="text-base font-black uppercase tracking-[0.1em] text-white">Administrator</p>
                    <div className="flex items-center gap-3 mt-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_#10b981]"></div>
                        <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.3em]">Stable Link</p>
                    </div>
                </div>
            </div>
        </div>
      </aside>

      {/* Main Mission Control Area */}
      <main className="flex-1 overflow-y-auto relative p-20 custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.03),transparent)]">
        {renderContent()}
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-6 px-10 py-7 rounded-[2.5rem] transition-all duration-700 group ${
      active 
        ? 'bg-white text-black shadow-[0_30px_60px_rgba(255,255,255,0.06)] translate-x-3' 
        : 'text-slate-700 hover:text-white hover:bg-white/5'
    }`}
  >
    <div className={`transition-all duration-700 ${active ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-12'}`}>
      {icon}
    </div>
    <span className="font-black text-[14px] uppercase tracking-[0.4em]">{label}</span>
  </button>
);

export default App;
