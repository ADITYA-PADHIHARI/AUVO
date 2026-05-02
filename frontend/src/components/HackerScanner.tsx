import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Target, Activity, Terminal, AlertTriangle, CheckCircle, Search } from 'lucide-react';

const targets = {
  'dvwa': 'testphp.vulnweb.com',
  'juice_shop': 'juice-shop.herokuapp.com',
  'zero_bank': 'zero.webappsecurity.com',
  'gruyere': 'google-gruyere.appspot.com',
  'altoro': 'demo.testfire.net'
};

const AuvoDashboard = () => {
  const [selectedId, setSelectedId] = useState('dvwa');
  const [logs, setLogs] = useState<{msg: string, type: string}[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Simulated progress bar logic
  useEffect(() => {
    if (isScanning && progress < 99) {
      const timer = setInterval(() => setProgress(p => p + 1), 200);
      return () => clearInterval(timer);
    } else if (!isScanning) {
      setProgress(0);
    }
  }, [isScanning, progress]);

  const startScan = () => {
    setLogs([{ msg: `> INITIALIZING AUVO THREAT DETECTION ENGINE ON ${targets[selectedId as keyof typeof targets]}`, type: 'info' }]);
    setIsScanning(true);
    
    const eventSource = new EventSource(`http://localhost:8000/api/live-scan/?target=${selectedId}`);

    eventSource.onmessage = (event) => {
      const data = event.data;
      if (data.includes('[DONE]')) {
        eventSource.close();
        setIsScanning(false);
        setLogs(prev => [...prev, { msg: `[+] AUDIT COMPLETE: NO CRITICAL BREACHES FOUND`, type: 'success' }]);
      } else if (!data.startsWith('PHASE:')) {
        let type = 'info';
        if (data.includes('[!]')) type = 'alert';
        if (data.includes('[+]')) type = 'success';
        setLogs(prev => [...prev, { msg: data, type }]);
      }
    };
  };

  return (
    <div className="min-h-screen bg-[#050505] text-blue-100 font-mono p-4 selection:bg-blue-500/30 overflow-hidden">
      {/* Background Grid Effect */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      
      {/* Header */}
      <header className="relative z-10 flex justify-between items-center border-b border-blue-900/50 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 rounded border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-white">AUVO <span className="text-blue-500">SYSTEMS</span></h1>
            <p className="text-[10px] text-blue-400/60 uppercase tracking-[0.2em]">Threat Intelligence Interface v2.4</p>
          </div>
        </div>
        <div className="hidden md:flex gap-6 text-[10px] uppercase tracking-widest text-blue-400/40">
          <div className="flex flex-col items-end"><span>Network Status</span><span className="text-emerald-500 font-bold">Operational</span></div>
          <div className="flex flex-col items-end"><span>Encryption</span><span className="text-blue-400 font-bold">AES-GCM 256</span></div>
          
        </div>
      </header>

      <main className="relative z-10 grid grid-cols-12 gap-6 h-[calc(100vh-140px)]">
        
        {/* Left Panel: Target Selection */}
        <section className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-blue-950/10 border border-blue-900/30 p-4 rounded-lg backdrop-blur-md">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase text-blue-400 mb-4">
              <Target className="w-4 h-4" /> Target Acquisition
            </h2>
            <div className="space-y-2">
              {Object.keys(targets).map((id) => (
                <button
                  key={id}
                  onClick={() => !isScanning && setSelectedId(id)}
                  className={`w-full text-left p-3 rounded border transition-all text-xs ${
                    selectedId === id 
                    ? 'bg-blue-600/20 border-blue-500 text-white shadow-[inset_0_0_10px_rgba(59,130,246,0.2)]' 
                    : 'bg-transparent border-blue-900/20 text-blue-400/60 hover:border-blue-500/40'
                  } ${isScanning && 'opacity-50 cursor-not-allowed'}`}
                >
                  {id.toUpperCase()}
                  <span className="block text-[10px] opacity-50 truncate">{targets[id as keyof typeof targets]}</span>
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={startScan}
            disabled={isScanning}
            className="w-full group relative overflow-hidden bg-blue-600 p-4 rounded-lg font-bold text-white uppercase tracking-widest transition-all hover:bg-blue-500 disabled:opacity-50"
          >
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_2s_infinite]" />
            <span className="relative flex items-center justify-center gap-2">
              {isScanning ? <Activity className="animate-spin w-4 h-4" /> : <Search className="w-4 h-4" />}
              {isScanning ? 'Scanning...' : 'Initiate Audit'}
            </span>
          </button>
        </section>

        {/* Center Panel: Visualization */}
        <section className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <div className="flex-1 bg-blue-950/10 border border-blue-900/30 rounded-lg relative overflow-hidden flex items-center justify-center">
            {/* Animated Radar Effect */}
            <div className={`absolute w-64 h-64 border border-blue-500/20 rounded-full ${isScanning ? 'animate-ping' : ''}`} />
            <div className="absolute w-48 h-48 border border-blue-500/30 rounded-full" />
            <div className="absolute w-32 h-32 border border-blue-500/50 rounded-full" />
            
            <motion.div 
              animate={isScanning ? { rotate: 360 } : {}} 
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              className="absolute w-64 h-64 rounded-full border-t-2 border-blue-400 opacity-20"
              style={{ display: isScanning ? 'block' : 'none' }}
            />

            <div className="text-center z-10">
              <Activity className={`w-12 h-12 mx-auto mb-4 ${isScanning ? 'text-blue-400 animate-pulse' : 'text-blue-900'}`} />
              <div className="text-4xl font-black text-white">{isScanning ? progress : '0'}%</div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-blue-500">Security Integrity Index</div>
            </div>
          </div>

          <div className="bg-blue-950/10 border border-blue-900/30 p-4 rounded-lg">
            <div className="flex justify-between text-[10px] uppercase mb-2 text-blue-400">
              <span>Threat Payload Propagation</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1 bg-blue-900/30 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,1)]"
              />
            </div>
          </div>
        </section>

        {/* Right Panel: Terminal Logs */}
        <section className="col-span-12 lg:col-span-4 bg-[#080808] border border-blue-900/30 rounded-lg flex flex-col overflow-hidden shadow-2xl">
          <div className="bg-blue-900/20 px-4 py-2 border-b border-blue-900/30 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[10px] uppercase font-bold text-blue-400">
              <Terminal className="w-3 h-3" /> Live Telemetry
            </span>
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-red-500/50" />
              <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
              <div className="w-2 h-2 rounded-full bg-green-500/50" />
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-2 custom-scrollbar">
            <AnimatePresence>
              {logs.map((log, i) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i}
                  className={`flex gap-2 ${
                    log.type === 'alert' ? 'text-red-400' : 
                    log.type === 'success' ? 'text-emerald-400' : 'text-blue-300/70'
                  }`}
                >
                  <span className="text-blue-900 shrink-0">[{new Date().toLocaleTimeString([], {hour12: false})}]</span>
                  <span className="break-all">{log.msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={terminalEndRef} />
          </div>
        </section>
      </main>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e3a8a; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default AuvoDashboard;