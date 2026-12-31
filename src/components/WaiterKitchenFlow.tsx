"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark,
  ShieldCheck,
  Building2,
  Lock,
  CheckCircle2,
  Play,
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
  onReplay,
}: WaiterKitchenFlowProps) {
  const phase = journey?.phase ?? "idle";
  const isReturning = phase === "returning";
  const isSettled = phase === "settled";
  const isActive = phase !== "idle" && phase !== "settled";

  const packetLeft =
    phase === "to-waiter"
      ? "28%"
      : phase === "encrypting"
      ? "50%"
      : phase === "to-kitchen"
      ? "72%"
      : phase === "settling"
      ? "86%"
      : "14%";

  return (
    <section className="relative rounded-2xl border border-stone-200 bg-white/90 px-5 py-4 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.08)] sm:px-7">
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Track Line */}
        <div className="pointer-events-none absolute left-[12%] right-[22%] top-1/2 hidden h-[2px] -translate-y-1/2 bg-stone-200 sm:block">
          <motion.div
            className="h-full"
            animate={{
              width:
                phase === "idle"
                  ? "0%"
                  : phase === "to-waiter"
                  ? "32%"
                  : phase === "encrypting"
                  ? "50%"
                  : phase === "to-kitchen"
                  ? "80%"
                  : "100%",
              backgroundColor: isReturning || isSettled ? "#059669" : "#D97706",
            }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Traveling Packet */}
        <AnimatePresence>
          {journey && phase !== "idle" && (
            <motion.div
              key={journey.id}
              initial={{ left: "14%", opacity: 0 }}
              animate={{
                left: packetLeft,
                opacity: 1,
                y: isReturning ? 18 : -22,
              }}
              exit={{ opacity: 0 }}
              transition={{ left: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
              className="pointer-events-none absolute top-1/2 z-20 hidden -translate-x-1/2 sm:block"
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold text-white shadow-md whitespace-nowrap ${
                  isReturning || isSettled ? "bg-emerald-600" : "bg-amber-500"
                }`}
              >
                {isReturning || isSettled ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                {isReturning || isSettled ? journey.utr : formatINR(journey.amount)}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3 Clean Nodes */}
        <div className="relative z-10 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-8">
          <div className="flex items-center gap-3 rounded-xl bg-[#FAF8F3] px-3 py-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                isSettled
                  ? "bg-emerald-600 text-white"
                  : phase === "to-waiter"
                  ? "bg-amber-500 text-white"
                  : "bg-slate-900 text-amber-100"
              }`}
            >
              <Landmark className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">Village Desk</p>
              <p className="text-[11px] text-stone-500 truncate">Paper &amp; Voice</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-amber-50/70 px-3 py-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                phase === "encrypting" || phase === "to-kitchen"
                  ? "bg-amber-500 text-white"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">CoopConnect</p>
              <p className="text-[11px] font-medium text-amber-800 truncate">No Custody · Encrypted</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-emerald-50/70 px-3 py-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                phase === "settling" || phase === "returning" || isSettled
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">Axis Bank</p>
              <p className="text-[11px] font-medium text-emerald-700 truncate">RBI / UPI Settled</p>
            </div>
          </div>
        </div>

        {/* Right Action */}
        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
          <button
            type="button"
            onClick={onReplay}
            disabled={isActive}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 disabled:opacity-50"
          >
            <Play className="h-3 w-3 text-emerald-600 fill-emerald-600" />
            {isActive ? "Sending..." : "Test Flow"}
          </button>
          {(journey?.utr || lastSettledUtr) && (
            <span className="font-mono text-[10px] text-emerald-700">
              ✓ {journey?.utr ?? lastSettledUtr}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
