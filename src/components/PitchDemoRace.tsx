"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Timer,
  Zap,
  Clock,
  CheckCircle2,
  X,
  RotateCcw,
  ScanLine,
  Printer,
  ShieldCheck,
  Building2,
  FileText,
} from "lucide-react";

interface PitchDemoRaceProps {
  isOpen: boolean;
  onToggle: () => void;
  onJumpToSenior: () => void;
}

const PAPER_STEPS = [
  "Locate member page in 400-page physical register",
  "Verify smudged handwriting & rubber stamp",
  "Calculate loan/pension balance on desk calculator",
  "Call district cooperative HQ for reconciliation",
  "Handwrite receipt & update physical passbook",
];

const COOP_STEPS = [
  { label: "Magic Lens OCR scans & validates ledger row", icon: ScanLine, time: 2.1 },
  { label: "CoopConnect encrypts zero-custody packet", icon: ShieldCheck, time: 4.8 },
  { label: "Axis Bank RBI Kitchen settles & stamps UTR", icon: Building2, time: 8.2 },
  { label: "Thermal slip S-04 printed & voice read aloud", icon: Printer, time: 11.4 },
];

export default function PitchDemoRace({
  isOpen,
  onToggle,
  onJumpToSenior,
}: PitchDemoRaceProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setElapsedSec(0);
    setIsRunning(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isRunning || !isOpen) return;
    const start = performance.now() - elapsedSec * 1000;
    let rafId = 0;

    const tick = (now: number) => {
      const next = (now - start) / 1000;
      if (next >= 12.2) {
        setElapsedSec(12.2);
        setIsRunning(false);
        return;
      }
      setElapsedSec(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, isOpen]);

  // Accelerated paper wait clock: 12 real seconds maps to 2 hours 00 min!
  const simulatedPaperMinutes = Math.min(120, Math.floor((elapsedSec / 12.2) * 120));
  const paperHours = Math.floor(simulatedPaperMinutes / 60);
  const paperMins = simulatedPaperMinutes % 60;
  const paperProgress = Math.min(16, (elapsedSec / 12.2) * 16);

  // CoopConnect completes in 11.4s
  const coopTimeDisplay = Math.min(11.4, elapsedSec).toFixed(1);
  const coopProgress = Math.min(100, (elapsedSec / 11.4) * 100);
  const coopFinished = elapsedSec >= 11.4;

  const handleRestart = () => {
    setElapsedSec(0);
    setIsRunning(true);
  };

  return (
    <>
      {/* Floating Pitch Demo Toggle Pill */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={onToggle}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full border-2 border-amber-300/80 bg-slate-900 px-5 py-3 text-xs font-bold uppercase tracking-wider text-amber-100 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.55)] transition hover:bg-slate-800 print:hidden"
      >
        <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
        <Timer className="h-4 w-4 text-amber-300" />
        {isOpen ? "Close Pitch Race" : "Start 10-Sec Pitch Demo"}
      </motion.button>

      {/* Side-by-Side Live Race Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-stone-300 bg-[#FAF8F3] shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-200 bg-[#F3EEE3] px-6 py-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
                    Live Investor Comparison · PACS Counter
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-slate-900">
                    Paper Ledger vs. CoopConnect Race
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onToggle}
                  className="rounded-xl border border-stone-300 bg-white p-2 text-stone-600 hover:bg-stone-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Two Race Lanes */}
              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                {/* LEFT: Traditional Paper Ledger */}
                <div className="flex flex-col rounded-2xl border-2 border-amber-700/25 bg-[#FBF6E9] p-5 shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-900/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-amber-900">
                      <FileText className="h-3 w-3" /> Traditional Paper Ledger
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-rose-700">
                      Still waiting...
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <Clock className="h-6 w-6 text-amber-700" />
                    <span className="font-mono text-4xl font-bold text-amber-950 tabular-nums">
                      {paperHours}h {String(paperMins).padStart(2, "0")}m
                    </span>
                    <span className="text-xs font-medium text-stone-600">
                      avg queue wait
                    </span>
                  </div>

                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-amber-900/10">
                    <div
                      className="h-full rounded-full bg-amber-600 transition-all duration-100"
                      style={{ width: `${paperProgress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-right font-mono text-[10px] font-semibold text-amber-800">
                    Clerk Progress: {Math.round(paperProgress)}% (Step 1 of 5)
                  </p>

                  <div className="mt-4 space-y-2">
                    {PAPER_STEPS.map((step, i) => (
                      <div
                        key={step}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                          i === 0
                            ? "border-amber-400 bg-amber-100/70 font-medium text-amber-950"
                            : "border-stone-200/80 bg-white/50 text-stone-400"
                        }`}
                      >
                        <span className="font-mono text-[10px] font-bold">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT: CoopConnect Live Highway */}
                <div
                  className={`flex flex-col rounded-2xl border-2 p-5 transition-colors ${
                    coopFinished
                      ? "border-emerald-500 bg-emerald-50/70 shadow-lg shadow-emerald-600/15"
                      : "border-emerald-600/30 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-emerald-800">
                      <Zap className="h-3 w-3" /> CoopConnect + CoopPay Plug
                    </span>
                    {coopFinished && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" /> DONE!
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <Zap className="h-6 w-6 text-emerald-600" />
                    <span className="font-mono text-4xl font-bold text-emerald-800 tabular-nums">
                      {coopTimeDisplay}s
                    </span>
                    <span className="text-xs font-medium text-emerald-700">
                      end-to-end settled
                    </span>
                  </div>

                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-emerald-600 transition-all duration-100"
                      style={{ width: `${coopProgress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-right font-mono text-[10px] font-bold text-emerald-700">
                    {coopFinished
                      ? "100% Verified · 630× Faster Than Paper"
                      : `Pipeline Progress: ${Math.round(coopProgress)}%`}
                  </p>

                  <div className="mt-4 space-y-2">
                    {COOP_STEPS.map((step) => {
                      const done = elapsedSec >= step.time;
                      const Icon = step.icon;
                      return (
                        <div
                          key={step.label}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-all ${
                            done
                              ? "border-emerald-400 bg-emerald-50 font-semibold text-emerald-900"
                              : "border-stone-200 bg-stone-50 text-stone-500"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            ) : (
                              <Icon className="h-4 w-4 shrink-0 text-stone-400" />
                            )}
                            <span>{step.label}</span>
                          </div>
                          <span className="font-mono text-[10px] shrink-0">
                            {step.time}s
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#F3EEE3]/70 px-6 py-4">
                <p className="text-xs text-stone-700">
                  <strong className="text-emerald-800">Impact:</strong> Elders get verified pension balances &amp; token slips in{" "}
                  <strong>under 15 seconds</strong> instead of standing in a 2-hour village queue.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Run Race Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggle();
                      onJumpToSenior();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    See Senior Express Slip
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
