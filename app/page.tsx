"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShieldAlert, CheckCircle, AlertTriangle, ExternalLink, Activity, Terminal } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MerchantRiskPage() {
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const simulateAnalysis = async () => {
    if (!url) return;
    setIsAnalyzing(true);
    setResult(null);
    try {
      const resp = await fetch("/api/analyze", {
        method: "POST",
        body: JSON.stringify({ url }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await resp.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <nav className="relative z-10 p-6 flex justify-between items-center border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg shadow-lg shadow-purple-500/20">
            <ShieldAlert size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">DAVID</span>
        </div>
        <div className="flex gap-6 text-sm font-medium text-zinc-400">
          <a href="#" className="hover:text-white transition-colors">Documentation</a>
          <a href="#" className="hover:text-white transition-colors">API Keys</a>
          <a href="#" className="p-1 px-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors">Enterprise</a>
        </div>
      </nav>

      <section className="relative z-10 max-w-5xl mx-auto pt-24 px-6 pb-20">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
            Merchant Risk <br /> Intelligence
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Autonomous merchant evaluation engine. Analyze policies, products, and trust signals to detect fraud and operational risk in seconds.
          </p>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.2 }}
           className="max-w-2xl mx-auto"
        >
          <div className="relative group p-1 rounded-2xl bg-gradient-to-b from-white/10 to-transparent border border-white/10 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity blur-md pointer-events-none rounded-2xl" />
            <div className="flex gap-2 p-2 relative bg-[#0d0d0d] rounded-xl overflow-hidden">
              <div className="flex-1 flex items-center px-4 gap-3">
                <Search size={18} className="text-zinc-500" />
                <input
                  type="text"
                  placeholder="Enter website URL (e.g. store.com)"
                  className="bg-transparent border-none focus:outline-none w-full text-zinc-200 placeholder:text-zinc-600 font-medium py-3"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              <button
                disabled={!url || isAnalyzing}
                onClick={simulateAnalysis}
                className="bg-white text-black px-6 py-3 rounded-lg font-bold hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Activity size={18} className="animate-spin" />
                    Analyzing...
                  </>
                ) : "Run Scan"}
              </button>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-12 max-w-xl mx-auto p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md"
            >
              <div className="flex items-center gap-3 mb-4">
                <Terminal size={18} className="text-purple-400" />
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Live Scan Logs</span>
              </div>
              <div className="space-y-2 font-mono text-[13px]">
                <LogLine text="Connecting to target..." delay={0} />
                <LogLine text="Extracting homepage links..." delay={1000} />
                <LogLine text="Found Policy: Refund/Return (Classified)" delay={1800} />
                <LogLine text="Found Product: Generic Watch A... generic-listing" delay={2500} />
                <LogLine text="Analyzing Catalog Consistency..." delay={3200} />
                <LogLine text="Calculating Risk Score..." delay={4000} />
              </div>
            </motion.div>
          )}

          {result && !isAnalyzing && (
             <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
             >
                <div className="md:col-span-2 space-y-6">
                  {/* Analysis Summary */}
                  <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <CheckCircle size={28} className="text-blue-500" />
                        <div>
                          <h3 className="text-2xl font-bold">{result.decision}</h3>
                          <p className="text-zinc-500 text-sm">{url}</p>
                        </div>
                      </div>
                      <div className="text-right">
                         <div className="text-4xl font-black text-white">{result.risk_score}</div>
                         <div className="text-[10px] uppercase tracking-widest text-zinc-500">Risk Score</div>
                      </div>
                    </div>
                    <p className="text-zinc-300 leading-relaxed mb-8">
                      {result.summary}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                          <div className="text-xs font-bold text-red-500 uppercase mb-2 flex items-center gap-2">
                            <ShieldAlert size={14} /> Red Flags
                          </div>
                          <ul className="space-y-1 text-sm text-zinc-400">
                             {result.red_flags?.map((f: string) => <li key={f}>• {f}</li>) ?? <li>No red flags detected</li>}
                          </ul>
                       </div>
                       <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                          <div className="text-xs font-bold text-blue-500 uppercase mb-2 flex items-center gap-2">
                            <CheckCircle size={14} /> Positive Signals
                          </div>
                          <ul className="space-y-1 text-sm text-zinc-400">
                             {result.positive_signals?.map((f: string) => <li key={f}>• {f}</li>) ?? <li>No positive signals detected</li>}
                          </ul>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                   <div className="p-6 rounded-3xl bg-white/5 border border-white/10 h-full flex flex-col justify-center items-center text-center">
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
                        <ExternalLink className="text-blue-400" />
                      </div>
                      <h4 className="font-bold mb-2">Detailed Audit</h4>
                      <p className="text-zinc-500 text-sm mb-6">Download the full policy and product consistency report for this merchant.</p>
                      <button className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-colors">
                        Export JSON Report
                      </button>
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </section>

      <footer className="relative z-10 py-12 px-6 border-t border-white/5 mt-20">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-2 grayscale brightness-200 opacity-50">
             <ShieldAlert size={18} />
             <span className="font-bold text-sm">DAVID RISK SYSTEMS</span>
           </div>
           <p className="text-zinc-600 text-xs">© 2026 David Analytics. All rights reserved. Powered by Advanced Risk AI.</p>
        </div>
      </footer>
    </main>
  );
}

function LogLine({ text, delay }: { text: string; delay: number }) {
  const [show, setShow] = useState(false);
  useState(() => {
    setTimeout(() => setShow(true), delay);
  });

  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -5 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex gap-3 text-zinc-400"
    >
      <span className="text-purple-600 select-none">›</span>
      <span>{text}</span>
    </motion.div>
  );
}
