import React, { useState, useEffect, useRef } from 'react';
import { initializeFirebase, initAuth, googleSignIn, getAccessToken, logout } from './firebase';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Calendar, Disc3, Shield, Power, Mic, Send, Inbox, User as UserIcon, Volume2, VolumeX } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import HologramView from './components/HologramView';

export default function App() {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const [mode, setMode] = useState<'lounge' | 'jarvis' | 'hologram'>('lounge');
  
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    initializeFirebase().then(() => {
      initAuth(
        (user, token) => {
          setUser(user);
          setToken(token);
          setNeedsAuth(false);
        },
        () => setNeedsAuth(true)
      );
    });
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setMode('lounge');
  };

  return (
    <div className="h-screen w-screen bg-[#050507] text-[#e0e0e0] font-sans selection:bg-cyan-500/30 overflow-hidden relative flex flex-col p-6 select-none">
      {/* High Density grid background effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#00f0ff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

      {needsAuth ? (
        <div className="flex-1 flex flex-col items-center justify-center z-10 relative px-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center max-w-sm w-full">
            <div className="mb-8 relative mx-auto w-24 h-24 flex items-center justify-center">
              <Shield className="w-10 h-10 text-cyan-400 opacity-80" />
              <div className="absolute inset-0 border border-cyan-500/40 rounded-full scale-110" />
              <div className="absolute inset-0 border-2 border-cyan-500/20 rounded-full scale-150 animate-pulse" />
            </div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-cyan-400 font-bold mb-2">Protocol Active</div>
            <h1 className="text-2xl font-light tracking-tighter text-white mb-4">J.A.R.V.I.S.</h1>
            <p className="text-white/40 mb-8 font-light text-[10px] tracking-wide leading-relaxed uppercase">
              Secure authentication required.<br/>Initialize workspace connection.
            </p>
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="bg-cyan-500 text-black hover:bg-cyan-400 flex items-center justify-center space-x-3 w-full py-3 rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-[0.98]"
            >
              {isLoggingIn ? (
                <Disc3 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Authenticate</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      ) : (
        <>
          <header className="flex justify-between items-end border-b border-white/10 pb-4 mb-6 z-10 shrink-0">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.3em] text-cyan-400 font-bold mb-1">Sentinel AI System v4.2.0</span>
              <h1 className="text-3xl font-light tracking-tighter text-white">Good <span className="font-medium">{time.getHours() < 12 ? 'Morning' : time.getHours() < 18 ? 'Afternoon' : 'Evening'}, {user?.displayName?.split(' ')[0] || 'Director'}</span></h1>
            </div>
            <div className="flex items-center space-x-8 text-right">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-white/40">Synapse Sync</span>
                <span className="text-sm font-mono text-emerald-400">STABLE: 98.4ms</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-white/40">Security Protocol</span>
                <span className="text-sm font-mono text-cyan-400">PROTECTIVE MASK ON</span>
              </div>
              <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg flex space-x-4 items-center">
                <span className="text-2xl font-mono leading-none">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
                <button onClick={handleLogout} className="text-white/40 hover:text-white transition-colors">
                   <Power className="w-5 h-5" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 grid grid-cols-12 gap-6 min-h-0 z-10">
            {/* LEFT COLUMN: Storage & Lounge */}
            <section className="col-span-3 flex flex-col space-y-6 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent pr-2">
              <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex-col">
                <h2 className="text-[11px] uppercase tracking-widest text-cyan-400 font-bold mb-4 flex justify-between">
                  <span>Encrypted Cloud Drive</span>
                  <span className="text-white/40">12.8 / 100 TB</span>
                </h2>
                <div className="space-y-4">
                  <div className="flex flex-col space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-medium">
                      <span className="text-white/60">Visual Memories</span><span>4.2 TB</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 w-[42%]" />
                    </div>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-medium">
                      <span className="text-white/60">BCI Log Data</span><span>1.8 TB</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 w-[18%]" />
                    </div>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-medium">
                      <span className="text-white/60">Legacy Documents</span><span>6.8 TB</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[68%]" />
                    </div>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10">
                  <h3 className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-3">Anticipated VR Nodes</h3>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="aspect-square bg-cyan-500/20 border border-cyan-500/30 rounded flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                    </div>
                    <div className="aspect-square bg-white/5 border border-white/10 rounded" />
                    <div className="aspect-square bg-white/5 border border-white/10 rounded" />
                    <div className="aspect-square bg-emerald-500/10 border border-emerald-500/30 rounded" />
                  </div>
                </div>
              </div>

              {/* Lounge Toggle */}
              <div 
                 onClick={() => setMode('lounge')}
                 className={`cursor-pointer transition-all border p-5 rounded-xl flex flex-col justify-between h-48 group ${
                   mode === 'lounge' 
                     ? 'bg-gradient-to-br from-amber-900/40 to-black border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
                     : 'bg-white/5 border-white/10 hover:border-amber-500/30'
                 }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`font-serif italic text-lg ${mode === 'lounge' ? 'text-amber-200' : 'text-white/50 group-hover:text-amber-200/50'}`}>Luxury Lounge</span>
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center ${mode === 'lounge' ? 'border-amber-500/50' : 'border-white/20'}`}>
                    <div className={`w-4 h-[1px] rotate-45 ${mode === 'lounge' ? 'bg-amber-200' : 'bg-white/50'}`} />
                    <div className={`w-4 h-[1px] -rotate-45 absolute ${mode === 'lounge' ? 'bg-amber-200' : 'bg-white/50'}`} />
                  </div>
                </div>
                <p className={`text-[10px] leading-relaxed uppercase tracking-tighter ${mode === 'lounge' ? 'text-amber-200/60' : 'text-white/40'}`}>
                  AI Hibernation Active. Enter the digital sanctuary for deep-state relaxation.
                </p>
                <button className={`w-full py-2 text-[10px] font-bold uppercase tracking-widest rounded-md mt-4 transition-colors ${
                  mode === 'lounge' ? 'bg-amber-500 text-black' : 'bg-white/10 text-white/50 group-hover:bg-amber-500/20 group-hover:text-amber-200'
                }`}>
                  {mode === 'lounge' ? 'Sanctuary Active' : 'Initialize Sanctuary'}
                </button>
              </div>
            </section>

            {/* CENTER COLUMN: Core Interaction */}
            <section className="col-span-6 flex flex-col min-h-0 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden" onClick={() => { if(mode === 'lounge') setMode('jarvis') }}>
               <AnimatePresence mode="wait">
                 {mode === 'lounge' ? (
                   <motion.div key="lounge" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                     <div className="text-center font-serif italic text-4xl text-amber-200/20">Standby...</div>
                   </motion.div>
                 ) : null}
               </AnimatePresence>
               
               <div className={`flex flex-col h-full w-full absolute inset-0 transition-opacity duration-500 z-10 bg-[#050507] ${mode === 'jarvis' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                 <JarvisTerminal token={token!} />
               </div>

               <div className={`flex flex-col h-full w-full absolute inset-0 transition-opacity duration-500 z-10 bg-black ${mode === 'hologram' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                 <HologramView isActive={mode === 'hologram'} />
               </div>
            </section>

            {/* RIGHT COLUMN: Integrations & Skills */}
            <section className="col-span-3 flex flex-col space-y-6 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex-1 flex flex-col min-h-[300px]">
                <h2 className="text-[11px] uppercase tracking-widest text-cyan-400 font-bold mb-4">Active Objectives</h2>
                <div className="flex-1 space-y-4 overflow-y-auto scrollbar-none">
                   
                   <div className="p-3 bg-white/5 border-l-2 border-cyan-500 rounded-r-md">
                     <div className="text-[10px] text-cyan-400 uppercase font-bold mb-1">Sub-Agent Orchestration</div>
                     <div className="text-xs text-white/80 leading-tight">Delegated market analysis to dynamic models...</div>
                     <div className="mt-2 text-[9px] text-white/40 font-mono">PROGRESS: 88%</div>
                   </div>

                   <div className="p-3 bg-white/5 border-l-2 border-purple-500 rounded-r-md">
                     <div className="text-[10px] text-purple-400 uppercase font-bold mb-1">Personal Security</div>
                     <div className="text-xs text-white/80 leading-tight">Deep-scanning local network and Workspace for zero-day threats.</div>
                     <div className="mt-2 text-[9px] text-white/40 font-mono">STATUS: SHIELDED</div>
                   </div>

                   <div className="p-3 bg-white/5 border-l-2 border-emerald-500 rounded-r-md">
                     <div className="text-[10px] text-emerald-400 uppercase font-bold mb-1">Decision Support</div>
                     <div className="text-xs text-white/80 leading-tight">Analyzing historical Drive data regarding Q3 roadmap.</div>
                     <div className="mt-2 text-[9px] text-white/40 font-mono">RESULT: REFINING...</div>
                   </div>

                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex-none">
                <h2 className="text-[11px] uppercase tracking-[0.2em] text-cyan-400 font-bold mb-4">Sub-Agent Core Selector</h2>
                <div className="grid grid-cols-2 gap-2">
                  <div onClick={() => setMode('jarvis')} className={`cursor-pointer transition-colors border text-[10px] py-3 flex items-center justify-center rounded font-bold uppercase tracking-tighter ${mode === 'jarvis' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/10 text-white/40 hover:text-white/80 hover:bg-white/10'}`}>Gemini 2.5 • Core</div>
                  <div onClick={() => setMode('hologram')} className={`cursor-pointer transition-colors border text-[10px] py-3 flex items-center justify-center rounded font-bold uppercase tracking-tighter ${mode === 'hologram' ? 'bg-purple-500/10 border-purple-500 text-purple-400' : 'bg-white/5 border-white/10 text-white/40 hover:text-white/80 hover:bg-white/10'}`}>Holo-Projection</div>
                  <div className="bg-white/5 border border-white/10 text-[10px] py-3 flex items-center justify-center rounded text-white/40 uppercase tracking-tighter">Claude 3.5 • Idle</div>
                  <div className="bg-white/5 border border-white/10 text-[10px] py-3 flex items-center justify-center rounded text-white/40 uppercase tracking-tighter">Llama 3 • Idle</div>
                </div>
                <div className="mt-5 text-[9px] text-center text-white/20 uppercase tracking-widest font-mono">
                  No Fees Applied - Zero Cost Mode
                </div>
              </div>
            </section>
          </main>

          {/* Footer Bar */}
          <footer className="h-12 border-t border-white/10 mt-6 flex items-center justify-between px-2 shrink-0 z-10">
            <div className="flex space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-500">Omni-Link Active</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500">Drive Encrypted</span>
              </div>
            </div>
            <div className="text-[9px] text-white/30 uppercase tracking-[0.4em]">
              Advanced Jarvis Integration • User ID: {user?.uid.substring(0,8).toUpperCase() || 'UNKNOWN'}
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

// Removed standalone LoungeView as it is integrated seamlessly

function JarvisTerminal({ token }: { token: string }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: 'Systems initialized. Voice synthesis loaded. Secure Workspace connection established. How may I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, []);

  const speakText = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#`~_]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Google UK English Female') || 
      v.name.includes('Samantha') || 
      (v.lang === 'en-GB' && v.name.includes('Female')) ||
      v.lang === 'en-GB'
    );
    
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 0.95; 
    utterance.pitch = 0.9;
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const newMessages = [...messages, { role: 'user' as const, text: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, accessToken: token })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages([...newMessages, { role: 'model', text: data.text }]);
        speakText(data.text);
      } else {
        const errorText = `System Error: ${data.error}`;
        setMessages([...newMessages, { role: 'model', text: errorText }]);
        speakText(errorText);
      }
    } catch (err) {
      const failureText = 'Network failure. Unable to reach core.';
      setMessages([...newMessages, { role: 'model', text: failureText }]);
      speakText(failureText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col w-full max-w-5xl mx-auto h-full p-4 pb-8"
    >
      <div className="flex-1 overflow-y-auto mb-6 pr-4 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className="flex items-center space-x-2 mb-2 px-1">
              {msg.role === 'model' ? (
                <>
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div>
                  <span className="text-[9px] font-bold tracking-widest uppercase text-cyan-400">J.A.R.V.I.S. • Core</span>
                </>
              ) : (
                <>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span className="text-[9px] font-bold tracking-widest uppercase text-emerald-400">Director</span>
                </>
              )}
            </div>
            <div className={`p-4 max-w-[85%] text-sm font-light leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-emerald-500/10 text-emerald-50 border border-emerald-500/20 rounded-xl rounded-tr-sm' 
                : 'bg-white/5 text-white/90 border border-white/10 rounded-xl rounded-tl-sm prose prose-sm prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10'
            }`}>
              {msg.role === 'user' ? (
                <span>{msg.text}</span>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col items-start">
             <div className="flex items-center space-x-2 mb-2 px-1">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div>
              <span className="text-[9px] font-bold tracking-widest uppercase text-cyan-400">J.A.R.V.I.S. • Synthesizing</span>
            </div>
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl rounded-tl-sm flex space-x-2 items-center">
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-cyan-400/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-cyan-400/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex-none flex space-x-4 h-14 w-full">
        <button 
          type="button"
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          className={`flex items-center justify-center w-14 rounded-full transition-colors border ${voiceEnabled ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'}`}
          title={voiceEnabled ? "Voice Output Enabled" : "Voice Output Muted"}
        >
          {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
        <form onSubmit={handleSend} className="flex-1 bg-black/40 border border-white/10 rounded-full px-6 flex items-center space-x-4 shadow-[0_0_20px_rgba(0,0,0,0.5)] focus-within:border-cyan-500/50 transition-colors">
          <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Awaiting your command, Director..."
            className="w-full h-full bg-transparent border-none text-white focus:outline-none focus:ring-0 placeholder:text-white/30 text-xs font-light tracking-wide italic"
            autoFocus
          />
        </form>
        <button 
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:bg-cyan-500 w-14 rounded-full transition-colors flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)] text-black"
        >
          <Send className="w-5 h-5 -ml-0.5" />
        </button>
      </div>
    </motion.div>
  );
}
