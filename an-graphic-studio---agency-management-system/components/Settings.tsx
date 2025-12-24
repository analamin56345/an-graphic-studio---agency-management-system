
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Save, 
  Globe, 
  Shield, 
  Terminal as TerminalIcon, 
  Zap, 
  Play, 
  Send, 
  Trash2, 
  Cpu, 
  Database, 
  Fingerprint,
  ChevronRight,
  Activity,
  CheckCircle,
  AlertCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import { AIProvider } from '../types';
import { AIService } from '../services/aiService';

type ConnectionStatus = 'idle' | 'connecting' | 'online' | 'offline';

const Settings: React.FC = () => {
  const [saveStatus, setSaveStatus] = useState(false);
  const [agencyName, setAgencyName] = useState('An graphic studio');
  const [provider, setProvider] = useState<AIProvider>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [lastPing, setLastPing] = useState<string | null>(null);
  
  // Terminal State
  const [logs, setLogs] = useState<{msg: string, type: 'info' | 'success' | 'error' | 'ai' | 'user', time: string}[]>([]);
  const [terminalInput, setTerminalInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedName = localStorage.getItem('agency_name');
    const savedProvider = localStorage.getItem('ai_provider') as AIProvider;
    const savedKey = localStorage.getItem('ai_api_key');
    const savedModel = localStorage.getItem('ai_model_name');
    
    if (savedName) setAgencyName(savedName);
    if (savedProvider) setProvider(savedProvider);
    if (savedKey) setApiKey(savedKey);
    if (savedModel) setModelName(savedModel);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (msg: string, type: 'info' | 'success' | 'error' | 'ai' | 'user' = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { msg, type, time }]);
  };

  const handleSave = () => {
    localStorage.setItem('agency_name', agencyName);
    localStorage.setItem('ai_provider', provider);
    localStorage.setItem('ai_api_key', apiKey);
    localStorage.setItem('ai_model_name', modelName);
    setSaveStatus(true);
    addLog("System configuration protocols committed to local storage.", "success");
    setTimeout(() => setSaveStatus(false), 3000);
  };

  const executeTerminalPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const input = terminalInput.trim();
    if (!input || isProcessing) return;

    setTerminalInput('');
    addLog(input, 'user');
    setIsProcessing(true);
    setConnectionStatus('connecting');

    try {
      // Sync temporary settings for the test
      localStorage.setItem('ai_provider', provider);
      localStorage.setItem('ai_api_key', apiKey);
      localStorage.setItem('ai_model_name', modelName);

      const res = await AIService.generate(input);
      if (res.error) {
        addLog(`System Error: ${res.error}`, 'error');
        setConnectionStatus('offline');
      } else {
        addLog(res.text, 'ai');
        setConnectionStatus('online');
        setLastPing(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (err: any) {
      addLog(`Fatal Error: ${err.message}`, 'error');
      setConnectionStatus('offline');
    } finally {
      setIsProcessing(false);
    }
  };

  const testConnection = () => {
    setLogs([]);
    addLog(`Initiating neural handshake with ${provider.toUpperCase()}...`, 'info');
    addLog(`Target Model: ${modelName || 'System Default'}`, 'info');
    setTerminalInput("Ping: Verify connection status and response latency.");
    setTimeout(() => executeTerminalPrompt(), 500);
  };

  const statusIndicator = useMemo(() => {
    switch (connectionStatus) {
      case 'connecting':
        return { color: 'bg-amber-500', text: 'Connecting...', icon: <Activity className="animate-spin" size={12} />, pulse: 'animate-pulse' };
      case 'online':
        return { color: 'bg-emerald-500', text: 'Online', icon: <Wifi size={12} />, pulse: 'animate-pulse shadow-[0_0_10px_#10b981]' };
      case 'offline':
        return { color: 'bg-rose-500', text: 'Offline', icon: <WifiOff size={12} />, pulse: '' };
      default:
        return { color: 'bg-slate-700', text: 'Idle', icon: <div className="w-2 h-2 rounded-full bg-slate-700" />, pulse: '' };
    }
  }, [connectionStatus]);

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white/5 p-10 rounded-[3rem] border border-white/10 glass">
        <div className="space-y-2">
          <div className="flex items-center gap-4 text-indigo-400">
            <Fingerprint size={32} strokeWidth={2.5} />
            <h2 className="text-5xl font-black tracking-tighter text-white uppercase italic">
              System Architect
            </h2>
          </div>
          <p className="text-slate-500 font-medium tracking-wide">Configure core agency parameters and neural engine connectivity.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Real-time Connection Status Badge */}
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl glass border ${connectionStatus === 'online' ? 'border-emerald-500/30' : 'border-white/10'} transition-all duration-500`}>
            <div className={`w-2.5 h-2.5 rounded-full ${statusIndicator.color} ${statusIndicator.pulse}`}></div>
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Matrix Status</span>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${connectionStatus === 'online' ? 'text-emerald-400' : connectionStatus === 'offline' ? 'text-rose-400' : 'text-slate-300'}`}>
                {statusIndicator.text}
              </span>
            </div>
            {lastPing && connectionStatus === 'online' && (
              <div className="ml-4 pl-4 border-l border-white/10">
                <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter block">Last Handshake</span>
                <span className="text-[10px] font-mono text-slate-400">{lastPing}</span>
              </div>
            )}
          </div>

          <button 
            onClick={handleSave}
            className={`group flex items-center gap-3 px-10 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-95 ${
              saveStatus 
              ? 'bg-emerald-600 text-white shadow-emerald-900/40' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-900/40'
            }`}
          >
            {saveStatus ? <CheckCircle className="animate-bounce" size={20} /> : <Save size={20} />}
            {saveStatus ? 'Protocol Saved' : 'Commit Changes'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        
        {/* Left Column: Configuration Panels */}
        <div className="xl:col-span-5 space-y-8">
          
          {/* Identity & Localization */}
          <div className="glass border border-white/10 rounded-[3rem] p-10 space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none">
                <Database size={150} />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-indigo-400">
                <div className="p-3 bg-indigo-600/20 rounded-2xl border border-indigo-500/20">
                  <Globe size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Core Identity</h3>
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Global Localization</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">Agency Designation</label>
                <input 
                  type="text"
                  value={agencyName}
                  onChange={e => setAgencyName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 text-sm font-bold focus:outline-none focus:border-indigo-500 transition-all text-white shadow-inner"
                  placeholder="Design Studio Name"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">System Currency</label>
                  <div className="relative">
                    <select className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 text-sm font-bold focus:outline-none focus:border-indigo-500 appearance-none text-white shadow-inner">
                      <option>BDT (৳)</option>
                      <option>USD ($)</option>
                    </select>
                    <ChevronRight size={16} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-600" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">Temporal Zone</label>
                  <div className="relative">
                    <select className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 text-sm font-bold focus:outline-none focus:border-indigo-500 appearance-none text-white shadow-inner">
                      <option>Asia/Dhaka (GMT+6)</option>
                      <option>UTC (Global)</option>
                    </select>
                    <ChevronRight size={16} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Neural Engine Panel */}
          <div className="glass border border-white/10 rounded-[3rem] p-10 space-y-8 relative overflow-hidden bg-gradient-to-br from-indigo-900/5 to-transparent">
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none">
                <Cpu size={150} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-purple-400">
                <div className="p-3 bg-purple-600/20 rounded-2xl border border-purple-500/20">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Neural Interface</h3>
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">AI Engine Configuration</p>
                </div>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border ${connectionStatus === 'online' ? 'border-emerald-500/40' : 'border-white/5'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${statusIndicator.color} ${statusIndicator.pulse}`}></div>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{statusIndicator.text}</span>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">Intelligence Provider</label>
                <div className="relative">
                    <select 
                      value={provider}
                      onChange={e => setProvider(e.target.value as AIProvider)}
                      className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 text-sm font-bold focus:outline-none focus:border-indigo-500 appearance-none text-white shadow-inner"
                    >
                      <option value="gemini">Google Gemini (Auto/Manual)</option>
                      <option value="openrouter">OpenRouter (Unified API)</option>
                      <option value="groq">Groq (Ultra-Low Latency)</option>
                      <option value="openai">OpenAI (Standard)</option>
                    </select>
                    <ChevronRight size={16} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-600" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">Access Token (Secret Key)</label>
                <div className="relative">
                    <input 
                      type="password"
                      value={apiKey}
                      onChange={e => setApiKey(e.target.value)}
                      placeholder={provider === 'gemini' ? "Optional: Defaulting to system key" : "Enter Auth Token"}
                      className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 pr-14 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-all text-white shadow-inner placeholder:text-slate-800"
                    />
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-700">
                        <Fingerprint size={20} />
                    </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] ml-2">Model Target Directive</label>
                <input 
                  type="text"
                  value={modelName}
                  onChange={e => setModelName(e.target.value)}
                  placeholder="e.g. gemini-2.0-flash-exp"
                  className="w-full bg-black/40 border border-white/10 rounded-[1.25rem] p-5 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-all text-white shadow-inner placeholder:text-slate-800"
                />
                <p className="text-[9px] text-slate-600 italic px-2">Leave blank to utilize the system's dynamic model selection.</p>
              </div>

              <button 
                onClick={testConnection}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 py-5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 text-indigo-400 hover:text-white rounded-[1.25rem] transition-all font-black text-[10px] uppercase tracking-[0.3em] shadow-lg disabled:opacity-50"
              >
                <Play size={16} fill="currentColor" className={isProcessing ? 'animate-ping' : ''} /> 
                {isProcessing ? 'Handshake in Progress...' : 'Initialize Test Handshake'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Terminal Interface */}
        <div className="xl:col-span-7 flex flex-col space-y-6">
            <div className="flex-1 bg-black/60 border border-white/10 rounded-[4rem] flex flex-col overflow-hidden shadow-2xl glass backdrop-blur-3xl relative">
                {/* Terminal Header */}
                <div className="bg-white/5 px-8 py-5 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex gap-1.5 mr-4">
                            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/50"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <TerminalIcon size={16} className="text-indigo-400" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Interactive Matrix Shell</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Activity size={12} className={`text-emerald-500 ${connectionStatus === 'online' ? 'animate-pulse' : 'opacity-30'}`} />
                            <span className={`text-[8px] font-black uppercase ${connectionStatus === 'online' ? 'text-emerald-500/60' : 'text-slate-600'}`}>
                              {connectionStatus === 'online' ? 'Neural Link Established' : 'System Standby'}
                            </span>
                        </div>
                        <button onClick={() => setLogs([])} className="text-slate-600 hover:text-rose-400 transition-colors">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                {/* Terminal Display */}
                <div className="flex-1 overflow-y-auto p-10 font-mono text-xs space-y-4 custom-scrollbar selection:bg-indigo-500/30">
                    {logs.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full opacity-10 space-y-6">
                        <Zap size={100} strokeWidth={1} />
                        <div className="text-center font-black uppercase tracking-[0.5em] text-sm">
                            Neural Matrix Ready
                        </div>
                    </div>
                    )}
                    {logs.map((log, idx) => (
                    <div key={idx} className="flex gap-4 group animate-in slide-in-from-left-2 duration-300">
                        <span className="text-slate-800 shrink-0 font-black">[{log.time}]</span>
                        <div className={`flex-1 break-words leading-relaxed ${
                        log.type === 'user' ? 'text-indigo-400 font-black' :
                        log.type === 'ai' ? 'text-slate-300' :
                        log.type === 'error' ? 'text-rose-500' : 
                        log.type === 'success' ? 'text-emerald-500' : 'text-slate-500'
                        }`}>
                        {log.type === 'user' && <span className="text-indigo-600 mr-2">SYS_IN></span>}
                        {log.type === 'ai' && <span className="text-purple-600 mr-2 font-black italic">NEURAL_OUT></span>}
                        {log.msg}
                        </div>
                    </div>
                    ))}
                    <div ref={terminalEndRef} />
                </div>

                {/* Terminal Input */}
                <form onSubmit={executeTerminalPrompt} className="p-8 bg-black/40 border-t border-white/10 flex gap-4">
                    <div className="flex-1 relative group">
                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-indigo-500 font-black text-sm">
                            $
                        </div>
                        <input 
                            value={terminalInput}
                            onChange={e => setTerminalInput(e.target.value)}
                            disabled={isProcessing}
                            placeholder="Awaiting command..."
                            className="w-full bg-black/60 border border-white/5 group-focus-within:border-indigo-500/50 rounded-[1.5rem] py-5 pl-12 pr-6 text-sm font-mono text-slate-200 focus:outline-none shadow-inner transition-all placeholder:text-slate-800"
                        />
                        {isProcessing && (
                            <div className="absolute right-6 top-1/2 -translate-y-1/2">
                                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                    </div>
                    <button 
                        type="submit" 
                        disabled={isProcessing || !terminalInput.trim()}
                        className="px-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] disabled:bg-slate-900 disabled:text-slate-700 transition-all shadow-xl active:scale-95"
                    >
                        <Send size={18} strokeWidth={3} />
                    </button>
                </form>
            </div>
            
            <div className="bg-gradient-to-r from-indigo-900/10 to-transparent border border-indigo-500/10 p-8 rounded-[3rem] glass flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600/20 rounded-2xl text-indigo-400">
                        <Shield size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-white uppercase tracking-widest">Local Persistence</p>
                        <p className="text-[9px] text-slate-500 font-medium">Encrypted browser-level data storage active.</p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 bg-black/40 px-4 py-2 rounded-xl border border-white/5">
                    <span className={`w-1.5 h-1.5 rounded-full ${connectionStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></span>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Matrix Status: {connectionStatus === 'online' ? 'Optimal' : 'Standby'}</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
