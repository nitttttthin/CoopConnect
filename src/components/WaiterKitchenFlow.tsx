"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark,
  ShieldCheck,
  Building2,
  Lock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { PacketJourney } from "@/lib/types";
import { formatINR } from "@/lib/seedData";

interface WaiterKitchenFlowProps {
  journey: PacketJourney | null;
  lastSettledUtr: string | null;
  totalSettledToday: number;
  settledCount: number;
  onReplay: () => void;
}

export default function WaiterKitchenFlow({
  journey,
  lastSettledUtr,
  totalSettledToday,
  settledCount,
  onReplay,
}: WaiterKitchenFlowProps) {
  const phase = journey?.phase ?? "idle";
  const isReturning = phase === "returning";
  const isSettled = phase === "settled";
  const isActive = phase !== "idle" && phase !== "settled";

  // Normalized X position of the traveling glowing packet (percentage along track)
  const packetLeft =
    phase === "to-waiter"
      ? "28%"
      : phase === "encrypting"
      ? "50%"
      : phase === "to-kitchen"
      ? "74%"
      : phase === "settling"
      ? "88%"
      : phase === "returning"
      ? "12%"
      : phase === "settled"
      ? "12%"
      : "12%";

  const statusText = (() => {
    switch (phase) {
      case "to-waiter":
        return `Dispatching ${journey?.memberName ?? "entry"} packet from village counter...`;
      case "encrypting":
        return "Zero-Custody Relay: AES-256 sealing — CoopConnect never holds funds";
      case "to-kitchen":
        return "Routing encrypted instruction to Axis Bank RBI Kitchen...";
      case "settling":
        return "Axis Bank Core & UPI Rails verifying and stamping UTR...";
      case "returning":
        return `Settlement tick returning to Village Desk · UTR ${journey?.utr ?? ""}`;
      case "settled":
        return `Verified & Settled via Axis Bank RBI Kitchen · UTR ${journey?.utr ?? lastSettledUtr}`;
      default:
        return "Drag the Magic Lens or speak an entry to watch a live encrypted packet travel";
    }
  })();

  return (
    <section className="relative overflow-hidden rounded-2xl border border-stone-300/80 bg-[#FFFEFA] shadow-[0_12px_32px_-16px_rgba(15,23,42,0.12)] paper-grain">
      {/* Subtle heritage top strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-[#F3EEE3]/70 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600 shadow-[0_0_8px_rgba(5,150,105,0.6)] animate-pulse" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-700">
            CoopPay Plug · Live Waiter &amp; Kitchen Highway
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-700/20 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
            <Lock className="h-2.5 w-2.5" />
            No Custody · Direct Settlement
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-stone-600">
            <span className="font-medium text-slate-800 tabular-nums">
              {formatINR(totalSettledToday)}
            </span>
            <span>settled ({settledCount} txns)</span>
          </div>
          <button
            type="button"
            onClick={onReplay}
            disabled={isActive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs transition hover:border-amber-500/60 hover:bg-amber-50/70 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isActive ? (
              <Sparkles className="h-3 w-3 animate-spin text-amber-600" />
            ) : (
              <RotateCcw className="h-3 w-3 text-slate-500" />
            )}
            {isActive ? "Packet In Flight" : "Send Test Packet"}
          </button>
        </div>
      </div>

      {/* 3-Node Highway Stage */}
      <div className="relative px-4 py-5 sm:px-8 sm:py-6">
        {/* Background highway track line */}
        <div className="pointer-events-none absolute left-[16%] right-[16%] top-[44%] hidden -translate-y-1/2 sm:block">
          <div className="relative h-1.5 w-full rounded-full bg-stone-200/90 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              animate={{
                width:
                  phase === "idle"
                    ? "0%"
                    : phase === "to-waiter"
                    ? "35%"
                    : phase === "encrypting"
                    ? "50%"
                    : phase === "to-kitchen"
                    ? "82%"
                    : "100%",
                background: isReturning || isSettled
                  ? "linear-gradient(90deg, #059669, #10B981)"
                  : "linear-gradient(90deg, #D97706, #F59E0B)",
              }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
            />
          </div>
          {/* Dashed rail markers */}
          <div className="mt-1.5 flex items-center justify-between px-4 text-[10px] font-mono text-stone-400">
            <span className="inline-flex items-center gap-1">
              <ArrowRight className="h-3 w-3 text-amber-600/70" /> Encrypted Order
            </span>
            <span className="inline-flex items-center gap-1">
              {isReturning || isSettled ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <ArrowLeft className="h-3 w-3" /> RBI/UPI Tick Returned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <ArrowLeft className="h-3 w-3 text-emerald-600/70" /> Settlement UTR Return
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Traveling Glowing Money-Request Packet */}
        <AnimatePresence>
          {journey && phase !== "idle" && (
            <motion.div
              key={journey.id}
              initial={{ left: "12%", opacity: 0, scale: 0.85 }}
              animate={{
                left: packetLeft,
                opacity: 1,
                scale: phase === "encrypting" || phase === "settling" ? 1.12 : 1,
                y: isReturning ? 14 : -14,
              }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{
                left: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 0.35 },
                scale: { duration: 0.25 },
              }}
              className="pointer-events-none absolute top-[40%] z-20 hidden -translate-x-1/2 -translate-y-1/2 sm:block"
            >
              <div
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-sm whitespace-nowrap ${
                  isReturning || isSettled
                    ? "border-emerald-400 bg-emerald-600 text-white shadow-emerald-600/35"
                    : "border-amber-300 bg-amber-500 text-white shadow-amber-500/40"
                }`}
              >
                {isReturning || isSettled ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="font-mono text-[11px] font-bold tracking-tight tabular-nums">
                  {isReturning || isSettled
                    ? `✓ ${journey.utr}`
                    : `${formatINR(journey.amount)} · AES`}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The 3 Nodes */}
        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6">
          {/* NODE 1: Village Bank Desk */}
          <motion.div
            animate={{
              borderColor:
                phase === "to-waiter"
                  ? "rgba(217,119,6,0.75)"
                  : isSettled
                  ? "rgba(5,150,105,0.7)"
                  : "rgba(214,211,209,0.9)",
              scale: phase === "to-waiter" || isSettled ? 1.02 : 1,
            }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-3.5 rounded-xl border-2 bg-[#FAF8F3] p-3.5 shadow-xs"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                isSettled
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                  : phase === "to-waiter"
                  ? "bg-amber-500 text-white shadow-md shadow-amber-500/30"
                  : "bg-slate-900 text-amber-200"
              }`}
            >
              <Landmark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Node 01 · Counter
              </p>
              <p className="truncate font-serif text-[15px] font-semibold text-slate-900">
                Village Bank Desk
              </p>
              <p className="truncate text-[11px] text-stone-500">
                PACS Paper · Voice Input
              </p>
            </div>
          </motion.div>

          {/* NODE 2: CoopConnect Waiter */}
          <motion.div
            animate={{
              borderColor:
                phase === "encrypting"
                  ? "rgba(217,119,6,0.9)"
                  : "rgba(214,211,209,0.9)",
              scale: phase === "encrypting" ? 1.03 : 1,
            }}
            transition={{ duration: 0.25 }}
            className="relative flex items-center gap-3.5 rounded-xl border-2 bg-gradient-to-br from-[#FFFEFA] to-[#FEF7E6] p-3.5 shadow-xs"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                phase === "encrypting" || phase === "to-kitchen"
                  ? "bg-amber-500 text-white shadow-lg shadow-amber-500/35"
                  : "bg-amber-100 text-amber-800 border border-amber-300/70"
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Node 02 · Waiter
                </p>
              </div>
              <p className="truncate font-serif text-[15px] font-semibold text-slate-900">
                CoopConnect Relay
              </p>
              <p className="truncate font-mono text-[10px] font-semibold text-amber-700">
                No Custody — Encrypted Packet
              </p>
            </div>
          </motion.div>

          {/* NODE 3: Axis Bank RBI Kitchen */}
          <motion.div
            animate={{
              borderColor:
                phase === "settling" || phase === "returning" || isSettled
                  ? "rgba(5,150,105,0.85)"
                  : "rgba(214,211,209,0.9)",
              scale: phase === "settling" ? 1.03 : 1,
            }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-3.5 rounded-xl border-2 bg-gradient-to-br from-[#FFFEFA] to-[#ECFDF5]/60 p-3.5 shadow-xs"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                phase === "settling" || phase === "returning" || isSettled
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/35"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-300/70"
              }`}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Node 03 · Kitchen
              </p>
              <p className="truncate font-serif text-[15px] font-semibold text-slate-900">
                Axis Bank RBI Kitchen
              </p>
              <p className="truncate text-[11px] font-medium text-emerald-700">
                Core Ledger · UPI / IMPS
              </p>
            </div>
          </motion.div>
        </div>

        {/* Live Status Ticker */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200/80 bg-[#FAF8F3] px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            {isSettled ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : isActive ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500 animate-ping" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            )}
            <span className={isSettled ? "font-semibold text-emerald-800" : ""}>
              {statusText}
            </span>
          </div>

          {(journey?.utr || lastSettledUtr) && (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-600/25 bg-emerald-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              UTR: {journey?.utr ?? lastSettledUtr}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
