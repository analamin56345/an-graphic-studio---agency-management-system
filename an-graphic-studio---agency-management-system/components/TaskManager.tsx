
import React, { useState, useEffect, useMemo } from 'react';
import { Task } from '../types';
import { addTask, toggleTask, deleteTask } from '../services/firebase';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Megaphone, 
  Share2, 
  ClipboardList, 
  Zap,
  LayoutList,
  Flame,
  Clock,
  AlertTriangle,
  RotateCcw,
  ChevronRight,
  Target,
  Rocket
} from 'lucide-react';

interface TaskManagerProps {
  tasks: Task[];
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks }) => {
  const [activeCategory, setActiveCategory] = useState<'Group Marketing' | 'WhatsApp Marketing'>('Group Marketing');
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const filteredTasks = tasks.filter(t => t.category === activeCategory);
  const completedCount = filteredTasks.filter(t => t.completed).length;
  const totalCount = filteredTasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleAddTask = async (text: string, deadline?: string) => {
    if (!text.trim()) return;
    await addTask({
      text: text,
      completed: false,
      category: activeCategory,
      deadline: deadline || newTaskDeadline || undefined,
      createdAt: Date.now()
    });
    setNewTaskText('');
    setNewTaskDeadline('');
  };

  const handleClearCompleted = async () => {
    const completedTasks = filteredTasks.filter(t => t.completed);
    if (window.confirm(`Permanently remove ${completedTasks.length} finished missions?`)) {
      for (const task of completedTasks) {
        await deleteTask(task.id);
      }
    }
  };

  const getRemainingTime = (deadline: string) => {
    const target = new Date(deadline);
    const diff = target.getTime() - currentTime.getTime();
    if (diff <= 0) return "OVERDUE";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) return `${Math.floor(hours / 24)}d left`;
    return `${hours}h ${mins}m left`;
  };

  const templates = [
    { text: "Post all group (Jersey), (Team poster)", icon: <Megaphone size={14}/>, color: "text-blue-400" },
    { text: "5 Post - Comment marketing (Per post 50+)", icon: <Zap size={14}/>, color: "text-yellow-400" },
    { text: "Client finding add information (50+)", icon: <Share2 size={14}/>, color: "text-emerald-400" }
  ];

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
      
      {/* SIDEBAR: MISSION STATS & TEMPLATES */}
      <div className="xl:col-span-4 space-y-8">
        <div className="glass border border-white/10 rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                <Rocket size={160} className="text-white" />
            </div>
            
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-indigo-600/20 rounded-2xl text-indigo-400 border border-indigo-500/20">
                    <Target size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <h3 className="text-2xl font-black tracking-tighter text-white uppercase italic">Objective Alpha</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Operational Efficiency</p>
                </div>
            </div>
            
            <div className="flex items-center gap-8 mb-10 bg-black/30 p-6 rounded-[2rem] border border-white/5 shadow-inner">
                <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">
                        <circle cx="48" cy="48" r="40" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                        <circle cx="48" cy="48" r="40" fill="transparent" stroke="#6366f1" strokeWidth="8" 
                            strokeDasharray={251.2} 
                            strokeDashoffset={251.2 - (251.2 * progress) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                        />
                    </svg>
                    <span className="absolute text-xl font-black text-white tabular-nums">{Math.round(progress)}%</span>
                </div>
                <div className="space-y-1">
                    <p className="text-4xl font-black text-white tracking-tighter tabular-nums">{completedCount}<span className="text-slate-600 text-xl font-bold mx-1">/</span>{totalCount}</p>
                    <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Missions Secured</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] text-slate-500 uppercase font-black tracking-[0.3em] ml-2">Rapid Deployment</label>
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                </div>
                {templates.map((tpl, i) => (
                    <button 
                        key={i}
                        onClick={() => handleAddTask(tpl.text)}
                        className="w-full group flex items-center justify-between p-5 rounded-3xl bg-white/5 border border-white/5 hover:border-indigo-500/30 hover:bg-white/10 transition-all active:scale-[0.98] shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 bg-black/40 rounded-2xl ${tpl.color} group-hover:scale-110 transition-transform`}>
                                {tpl.icon}
                            </div>
                            <span className="text-xs font-bold text-slate-300 group-hover:text-white text-left line-clamp-1">{tpl.text}</span>
                        </div>
                        <Plus size={14} className="text-slate-600 group-hover:text-indigo-400" />
                    </button>
                ))}
            </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900/10 to-transparent border border-indigo-500/10 p-8 rounded-[3rem] glass">
            <div className="flex items-center gap-3 mb-4">
                <Flame size={18} className="text-orange-500" />
                <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em]">Neural Protocol</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-medium italic">
                Strategic outreach consistency increases conversion potential by <span className="text-indigo-400 font-black">400%</span>. 
                Maintain mission velocity to dominate the market matrix.
            </p>
        </div>
      </div>

      {/* MAIN BOARD: MISSION DEPLOYMENT */}
      <div className="xl:col-span-8 space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-1">
                <h2 className="text-5xl font-black tracking-tighter text-white uppercase italic">Command Board</h2>
                <p className="text-slate-500 font-medium tracking-wide">Deployment console for daily marketing intelligence.</p>
            </div>
            <div className="flex p-2 bg-white/5 rounded-3xl border border-white/10 glass shadow-2xl">
                <button 
                    onClick={() => setActiveCategory('Group Marketing')}
                    className={`flex items-center gap-3 px-8 py-4 rounded-[1.25rem] text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeCategory === 'Group Marketing' 
                        ? 'bg-white text-black shadow-xl shadow-white/10' 
                        : 'text-slate-500 hover:text-white'
                    }`}
                >
                    <Megaphone size={16} /> Groups
                </button>
                <button 
                    onClick={() => setActiveCategory('WhatsApp Marketing')}
                    className={`flex items-center gap-3 px-8 py-4 rounded-[1.25rem] text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeCategory === 'WhatsApp Marketing' 
                        ? 'bg-white text-black shadow-xl shadow-white/10' 
                        : 'text-slate-500 hover:text-white'
                    }`}
                >
                    <Share2 size={16} /> WhatsApp
                </button>
            </div>
        </header>

        <div className="glass border border-white/10 rounded-[4rem] overflow-hidden shadow-2xl flex flex-col min-h-[650px] relative">
            {/* NEW MISSION FORM */}
            <form 
                onSubmit={(e) => { e.preventDefault(); handleAddTask(newTaskText); }} 
                className="p-10 border-b border-white/10 bg-white/[0.02] space-y-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 relative group">
                        <ClipboardList className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={22} />
                        <input 
                            type="text" 
                            placeholder={`Define new mission for ${activeCategory.split(' ')[0]}...`}
                            value={newTaskText}
                            onChange={(e) => setNewTaskText(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-3xl pl-16 pr-6 py-6 focus:outline-none focus:border-indigo-500 transition-all text-sm font-bold shadow-inner placeholder:text-slate-700 text-white"
                        />
                    </div>
                    <div className="relative group">
                        <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={20} />
                        <input 
                            type="datetime-local" 
                            value={newTaskDeadline}
                            onChange={(e) => setNewTaskDeadline(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-3xl pl-14 pr-6 py-6 focus:outline-none focus:border-indigo-500 text-[10px] font-black text-slate-400 font-mono shadow-inner appearance-none"
                        />
                    </div>
                </div>
                <button 
                    type="submit"
                    disabled={!newTaskText.trim()}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-800 disabled:to-slate-900 text-white py-6 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-4 shadow-[0_20px_60px_rgba(79,70,229,0.3)] active:scale-[0.99] disabled:shadow-none"
                >
                    <Plus size={24} strokeWidth={3} /> Launch Mission Protocol
                </button>
            </form>

            {/* MISSION FEED */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                {filteredTasks.length > 0 ? (
                    <div className="space-y-4">
                        {filteredTasks.map((task, index) => {
                            const isOverdue = task.deadline && !task.completed && new Date(task.deadline) < currentTime;
                            const timeLabel = task.deadline ? getRemainingTime(task.deadline) : null;
                            
                            return (
                                <div 
                                    key={task.id} 
                                    className={`group relative p-6 flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-[2.5rem] transition-all duration-500 ${
                                        task.completed ? 'opacity-40' : 'hover:border-indigo-500/30 hover:bg-white/[0.06] hover:translate-x-2'
                                    } ${isOverdue ? 'border-rose-500/30 bg-rose-500/5' : ''}`}
                                >
                                    <div className="flex items-center gap-8 flex-1">
                                        <div className="text-[10px] font-black text-slate-700 w-8 text-center tabular-nums italic">
                                            #{String(index + 1).padStart(2, '0')}
                                        </div>
                                        <button 
                                            onClick={() => toggleTask(task.id, !task.completed)} 
                                            className={`transition-all transform active:scale-75 ${
                                              task.completed ? 'text-emerald-500' : 'text-slate-700 hover:text-indigo-400'
                                            }`}
                                        >
                                            {task.completed ? <CheckCircle2 size={36} strokeWidth={2} /> : <Circle size={36} strokeWidth={2} />}
                                        </button>
                                        <div className="flex flex-col space-y-1">
                                            <span className={`text-lg font-black tracking-tight transition-all ${task.completed ? 'line-through text-slate-600' : 'text-white'}`}>
                                                {task.text}
                                            </span>
                                            {task.deadline && (
                                                <div className={`flex items-center gap-2.5 text-[9px] font-black uppercase tracking-[0.2em] ${isOverdue ? 'text-rose-500' : 'text-indigo-400/80'}`}>
                                                    {isOverdue ? <AlertTriangle size={14} strokeWidth={3} className="animate-pulse" /> : <Clock size={14} />}
                                                    {isOverdue ? 'CRITICAL: MISSION OVERDUE' : `ETA: ${new Date(task.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} (${timeLabel})`}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={() => { if(confirm("Confirm deletion of mission intelligence?")) deleteTask(task.id); }}
                                        className="p-4 text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all md:opacity-0 group-hover:opacity-100 active:scale-90"
                                        title="Purge Mission"
                                    >
                                        <Trash2 size={22} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-40 flex flex-col items-center justify-center space-y-8 opacity-20">
                        <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center border border-white/10 shadow-inner">
                            <ClipboardList size={64} strokeWidth={1} />
                        </div>
                        <div className="text-center space-y-2">
                            <p className="text-3xl font-black uppercase italic tracking-tighter text-white">Board Sterile</p>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Awaiting tactical assignment</p>
                        </div>
                    </div>
                )}
            </div>

            {/* MISSION LOGIC FOOTER */}
            <div className="px-10 py-6 bg-black/60 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-8 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
                    <span className="flex items-center gap-2"><LayoutList size={12}/> Total Units: {totalCount}</span>
                    <span className="flex items-center gap-2 text-indigo-500/60"><Rocket size={12}/> Success Probability: {Math.round(progress)}%</span>
                </div>
                {completedCount > 0 && (
                    <button 
                        onClick={handleClearCompleted}
                        className="flex items-center gap-3 text-[10px] font-black text-rose-500/50 hover:text-rose-500 uppercase tracking-widest transition-all hover:scale-105 active:scale-95 group"
                    >
                        <RotateCcw size={16} strokeWidth={3} className="group-hover:rotate-[-180deg] transition-transform duration-500" /> 
                        Purge Finished Missions
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
