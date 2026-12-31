"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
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
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Compact Member Passbooks */}
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-serif text-lg font-semibold text-slate-900">
            Member Passbooks
          </h3>
          <span className="text-xs text-stone-500">Tap to open Senior Express</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {members.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onOpenMemberInSeniorMode(m.id)}
              className="group flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3 text-left transition hover:border-amber-400 hover:shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-xs font-bold text-white"
                  style={{ backgroundColor: m.accentColor }}
                >
                  {m.avatarInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{m.name}</p>
                  <p className="truncate font-mono text-[10px] text-stone-500">
                    {m.passbookId}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {formatINR(m.balance)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Simple Recent Activity List */}
      <div className="lg:col-span-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-serif text-lg font-semibold text-slate-900">
            Recent Settlements
          </h3>
          <span className="font-mono text-xs text-emerald-700">{entries.length} entries</span>
        </div>

        <div className="max-h-[260px] overflow-y-auto rounded-xl border border-stone-200 bg-white divide-y divide-stone-100">
          <AnimatePresence initial={false}>
            {entries.map((entry) => {
              const isAnomaly = entry.status === "anomaly";
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isAnomaly ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-900">
                        {entry.memberName}
                      </p>
                      <p className="truncate font-mono text-[10px] text-stone-500">
                        {isAnomaly ? "Review needed" : entry.utr}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                      entry.direction === "debit"
                        ? "text-rose-700"
                        : isAnomaly
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {entry.direction === "debit" ? "−" : "+"}
                    {formatINR(entry.amount)}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
