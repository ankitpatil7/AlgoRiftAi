import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ShieldCheck, Terminal } from "lucide-react";

const BOOT_LOGS = [
  { at: 0, code: "0x01", text: "BOOTING ALGORIFT_AI KERNEL v2.0..." },
  { at: 20, code: "0x02", text: "MOUNTING LANGGRAPH MULTI-AGENT ROUTER..." },
  { at: 45, code: "0x03", text: "CONNECTING REDIS SESSION & MEMORY CACHE..." },
  { at: 70, code: "0x04", text: "CALIBRATING GROQ / GEMINI / OPENROUTER NODES..." },
  { at: 92, code: "0x05", text: "HANDSHAKE VERIFIED // ACCESS GRANTED" },
];

const GLYPHS = "01ABCDEF#$%@*&";

function SplashLoader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [cipher, setCipher] = useState("A7F9::0x1E");

  useEffect(() => {
    const start = performance.now();
    const duration = 2300;
    let rafId;
    let doneTimer;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Slight ease-out curve with micro-jitter feel
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = setTimeout(() => {
          onComplete?.();
        }, 280);
      }
    };

    rafId = requestAnimationFrame(tick);

    const cipherInterval = setInterval(() => {
      let s = "";
      for (let i = 0; i < 10; i++) {
        s += i === 4 ? "::" : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setCipher(s);
    }, 75);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(doneTimer);
      clearInterval(cipherInterval);
    };
  }, [onComplete]);

  const visibleLogs = BOOT_LOGS.filter((log) => progress >= log.at);
  const segments = 24;
  const filledSegments = Math.round((progress / 100) * segments);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-[#05070b] text-emerald-400 flex items-center justify-center p-4 overflow-hidden select-none"
      style={{ fontFamily: "'JetBrains Mono', monospace" }}
    >
      {/* Subtle cyber grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(16,185,129,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.12) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-emerald-500/10 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 rounded-full bg-cyan-500/10 blur-[140px] pointer-events-none" />

      {/* Scanline sweep */}
      <motion.div
        animate={{ y: ["-100%", "200%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-emerald-400/[0.06] to-transparent pointer-events-none"
      />

      <div className="relative w-full max-w-xl rounded-2xl border border-emerald-500/25 bg-[#080c12]/90 backdrop-blur-xl p-6 sm:p-8 shadow-[0_0_60px_-15px_rgba(16,185,129,0.3)]">
        {/* Terminal top bar */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-emerald-500/15">
          <div className="flex items-center gap-2 text-xs text-emerald-300/90">
            <Terminal size={14} className="text-emerald-400" />
            <span>algorift@neural-core:~# ./boot.sh</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-cyan-400/80 hidden sm:inline">
              [{cipher}]
            </span>
            <button
              onClick={onComplete}
              className="text-[11px] px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-300 transition-colors cursor-pointer"
            >
              SKIP &gt;&gt;
            </button>
          </div>
        </div>

        {/* Brand & Huge Percentage Counter */}
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-cyan-400 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Multi-Agent Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-300 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              AlgoRiftAI
            </h1>
          </div>

          <div className="text-right leading-none">
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tighter text-emerald-300 tabular-nums drop-shadow-[0_0_16px_rgba(52,211,153,0.45)]">
              {String(progress).padStart(2, "0")}
              <span className="text-xl sm:text-2xl text-cyan-400 ml-0.5">%</span>
            </div>
          </div>
        </div>

        {/* Segmented Hacker Progress Bar */}
        <div
          className="grid gap-1 mb-3 p-1.5 rounded-lg bg-black/50 border border-emerald-500/20"
          style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: segments }).map((_, i) => {
            const active = i < filledSegments;
            return (
              <div
                key={i}
                className={`h-3 rounded-[2px] transition-all duration-100 ${
                  active
                    ? "bg-gradient-to-t from-emerald-500 to-cyan-300 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                    : "bg-emerald-950/50"
                }`}
              />
            );
          })}
        </div>

        {/* Smooth thin progress line */}
        <div className="w-full h-1 rounded-full bg-emerald-950/60 overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Live Boot Sequence Logs */}
        <div className="space-y-2 text-xs min-h-[116px] bg-black/40 rounded-xl p-3.5 border border-white/[0.05]">
          {visibleLogs.map((log, idx) => {
            const isLast = idx === visibleLogs.length - 1;
            return (
              <motion.div
                key={log.code}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex items-center gap-2 ${
                  log.at === 92
                    ? "text-cyan-300 font-semibold"
                    : "text-emerald-400/85"
                }`}
              >
                <span className="text-emerald-600">[{log.code}]</span>
                <span className="truncate">{log.text}</span>
                {isLast && progress < 100 && (
                  <span className="inline-block w-1.5 h-3.5 bg-emerald-400 animate-pulse shrink-0" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Footer status */}
        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5 text-emerald-400/75">
            <ShieldCheck size={13} />
            <span>ENCRYPTED GATEWAY LINK</span>
          </span>
          <span>{progress === 100 ? "READY" : "LOADING MODULES..."}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default SplashLoader;
