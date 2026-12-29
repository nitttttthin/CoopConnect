"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Mic,
  ScanLine,
  Upload,
  ArrowRight,
  Users,
  Landmark,
  Sprout,
  HeartHandshake,
} from "lucide-react";
import { CoopMember, DigitalEntry } from "@/lib/types";
import { formatINR } from "@/lib/seedData";

interface MemberVaultStripProps {
  members: CoopMember[];
  entries: DigitalEntry[];
  onOpenMemberInSeniorMode: (memberId: string) => void;
}

export default function MemberVaultStrip({
  members,
  entries,
  onOpenMemberInSeniorMode,
}: MemberVaultStripProps) {
  const roleIcon = (role: CoopMember["role"]) => {
    if (role === "senior") return <HeartHandshake className="h-3.5 w-3.5" />;
    if (role === "farmer") return <Sprout className="h-3.5 w-3.5" />;
    return <Users className="h-3.5 w-3.5" />;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Live Passbook Cards */}
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
              Village Cooperative Accounts · Live Balances
            </p>
            <h3 className="font-serif text-xl font-semibold text-slate-900">
              Digital Member Passbooks
            </h3>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-600">
            <Landmark className="h-3 w-3 text-amber-700" />
            Tap any card for Senior Express
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {members.map((m) => (
            <motion.button
              key={m.id}
              type="button"
              layout
              whileHover={{ y: -2 }}
              onClick={() => onOpenMemberInSeniorMode(m.id)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-300/80 bg-[#FFFEFA] p-4 text-left shadow-xs transition hover:border-amber-500/70 hover:shadow-md paper-grain"
            >
              {/* Top thin stitched accent bar */}
              <span
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: m.accentColor }}
              />

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-serif text-sm font-bold text-white shadow-sm"
                    style={{ backgroundColor: m.accentColor }}
                  >
                    {m.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-[15px] font-bold text-slate-900">
                      {m.name}
                    </p>
                    <p className="truncate font-mono text-[10px] text-stone-500">
                      {m.passbookId} · {m.village}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600 shrink-0">
                  {roleIcon(m.role)}
                  {m.role === "senior"
                    ? "Elder"
                    : m.role === "farmer"
                    ? "Farmer"
                    : "SHG"}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-dashed border-stone-200 pt-2.5">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-wider text-stone-500">
                    Verified Balance
                  </p>
                  <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {formatINR(m.balance)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                  Open Passbook
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Tactile Stamped Voucher Vault Feed */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Axis Bank RBI Verified
            </p>
            <h3 className="font-serif text-xl font-semibold text-slate-900">
              Stamped Digital Vault
            </h3>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
            {entries.length} slips
          </span>
        </div>

        <div className="flex-1 overflow-y-auto rounded-2xl border border-stone-300/80 bg-[#F3EEE3]/55 p-3 max-h-[405px]">
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {entries.map((entry) => {
                const isAnomaly = entry.status === "anomaly";
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: -12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className={`rounded-xl border bg-[#FFFEFA] p-3 shadow-xs ${
                      isAnomaly
                        ? "border-amber-400 bg-amber-50/60"
                        : "border-emerald-500/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            isAnomaly
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {entry.source === "voice" ? (
                            <Mic className="h-3.5 w-3.5" />
                          ) : entry.source === "upload" ? (
                            <Upload className="h-3.5 w-3.5" />
                          ) : (
                            <ScanLine className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-slate-900">
                            {entry.memberName}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            {entry.txType} ·{" "}
                            <span className="font-mono text-[10px]">
                              {entry.passbookId}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                          entry.direction === "debit"
                            ? "text-rose-700"
                            : isAnomaly
                            ? "text-amber-800"
                            : "text-emerald-700"
                        }`}
                      >
                        {entry.direction === "debit" ? "−" : "+"}
                        {formatINR(entry.amount)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-dashed border-stone-200 pt-1.5 font-mono text-[9.5px]">
                      {isAnomaly ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                          <AlertTriangle className="h-3 w-3" />
                          Pending Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          UTR: {entry.utr}
                        </span>
                      )}
                      <span className="text-stone-400">{entry.timestamp}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
