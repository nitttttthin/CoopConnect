"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark,
  RotateCcw,
  HeartHandshake,
  BookOpen,
} from "lucide-react";
import {
  CoopState,
  DigitalEntry,
  LedgerSourceRow,
  PacketJourney,
} from "@/lib/types";
import {
  generateMockUTR,
  getInitialState,
} from "@/lib/seedData";
import { ParsedVoiceEntry } from "@/lib/voiceParser";
import WaiterKitchenFlow from "@/components/WaiterKitchenFlow";
import MagicLensScanner from "@/components/MagicLensScanner";
import BoloToLedger from "@/components/BoloToLedger";
import SeniorExpressMode from "@/components/SeniorExpressMode";
import MemberVaultStrip from "@/components/MemberVaultStrip";
import PitchDemoRace from "@/components/PitchDemoRace";

const STORAGE_KEY = "coopconnect_magic_desk_v1";

type DeskMode = "desk" | "senior";

export default function CoopConnectPage() {
  const [state, setState] = useState<CoopState>(() => getInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<DeskMode>("desk");
  const [selectedSeniorId, setSelectedSeniorId] = useState<string>("m-lakshmi");
  const [journey, setJourney] = useState<PacketJourney | null>(null);
  const [lastSettledUtr, setLastSettledUtr] = useState<string | null>(
    "AXIS26362819874"
  );
  const [isRaceOpen, setIsRaceOpen] = useState(false);

  const timersRef = useRef<number[]>([]);

  // Load persisted state from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CoopState;
        if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.entries)) {
          setState(parsed);
          if (parsed.entries[0]?.utr && parsed.entries[0].status === "settled") {
            setLastSettledUtr(parsed.entries[0].utr);
          }
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Launch the live 3-node Waiter & Kitchen encrypted packet animation
  const triggerPacketJourney = useCallback(
    (payload: {
      entryId: string;
      memberName: string;
      txType: DigitalEntry["txType"];
      amount: number;
      direction: "credit" | "debit";
      utr: string;
    }) => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];

      const packetId = `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setJourney({
        id: packetId,
        ...payload,
        phase: "to-waiter",
        startedAt: Date.now(),
      });

      const schedule = (ms: number, phase: PacketJourney["phase"]) => {
        const id = window.setTimeout(() => {
          setJourney((prev) =>
            prev && prev.id === packetId ? { ...prev, phase } : prev
          );
          if (phase === "settled") {
            setLastSettledUtr(payload.utr);
          }
        }, ms);
        timersRef.current.push(id);
      };

      schedule(520, "encrypting");
      schedule(1220, "to-kitchen");
      schedule(1920, "settling");
      schedule(2620, "returning");
      schedule(3360, "settled");
    },
    []
  );

  // Format current time neatly
  const nowTime = () =>
    new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  // Handle a handwritten row scanned by the Magic Lens
  const handleRowScanned = useCallback(
    (row: LedgerSourceRow) => {
      const utr = generateMockUTR();
      const entryId = `lens-${row.id}-${Date.now()}`;
      const isAnomaly = Boolean(row.anomaly);

      setState((prev) => {
        if (prev.scannedRowIds.includes(row.id)) return prev;

        const newEntry: DigitalEntry = {
          id: entryId,
          source: "magic-lens",
          memberId: row.memberId,
          memberName: row.memberName,
          passbookId: row.passbookId,
          txType: row.txType,
          amount: row.amount,
          direction: row.direction,
          status: isAnomaly ? "anomaly" : "settled",
          anomalyNote: row.anomaly,
          utr: isAnomaly ? "REVIEW-REQ" : utr,
          timestamp: nowTime(),
          ledgerRowId: row.id,
        };

        const updatedMembers = isAnomaly
          ? prev.members
          : prev.members.map((m) =>
              m.id === row.memberId
                ? {
                    ...m,
                    balance:
                      row.direction === "debit"
                        ? Math.max(0, m.balance - row.amount)
                        : m.balance + row.amount,
                    lastUpdated: "Just now",
                  }
                : m
            );

        return {
          ...prev,
          members: updatedMembers,
          entries: [newEntry, ...prev.entries],
          scannedRowIds: [...prev.scannedRowIds, row.id],
        };
      });

      if (!isAnomaly) {
        triggerPacketJourney({
          entryId,
          memberName: row.memberName,
          txType: row.txType,
          amount: row.amount,
          direction: row.direction,
          utr,
        });
      }
    },
    [triggerPacketJourney]
  );

  // Resolve a flagged amber anomaly & settle via Axis Bank
  const handleResolveAnomaly = useCallback(
    (row: LedgerSourceRow) => {
      const utr = generateMockUTR();
      setState((prev) => {
        if (prev.resolvedRowIds.includes(row.id)) return prev;

        const updatedEntries = prev.entries.map((e) =>
          e.ledgerRowId === row.id
            ? { ...e, status: "settled" as const, utr, anomalyNote: undefined }
            : e
        );

        const updatedMembers = prev.members.map((m) =>
          m.id === row.memberId
            ? {
                ...m,
                balance:
                  row.direction === "debit"
                    ? Math.max(0, m.balance - row.amount)
                    : m.balance + row.amount,
                lastUpdated: "Just now",
              }
            : m
        );

        return {
          ...prev,
          members: updatedMembers,
          entries: updatedEntries,
          resolvedRowIds: [...prev.resolvedRowIds, row.id],
        };
      });

      triggerPacketJourney({
        entryId: `resolved-${row.id}`,
        memberName: row.memberName,
        txType: row.txType,
        amount: row.amount,
        direction: row.direction,
        utr,
      });
    },
    [triggerPacketJourney]
  );

  // Handle uploaded photo scan
  const handleUploadedImageScan = useCallback(
    (fileName: string) => {
      const utr = generateMockUTR();
      const entryId = `upload-${Date.now()}`;
      const newEntry: DigitalEntry = {
        id: entryId,
        source: "upload",
        memberId: "m-suresh",
        memberName: "Suresh Patel",
        passbookId: "PACS-0419",
        txType: "Cash Deposit",
        amount: 3500,
        direction: "credit",
        status: "settled",
        utr,
        timestamp: nowTime(),
        rawTranscript: `Scanned photo: ${fileName}`,
      };

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === "m-suresh"
            ? { ...m, balance: m.balance + 3500, lastUpdated: "Just now" }
            : m
        ),
        entries: [newEntry, ...prev.entries],
      }));

      triggerPacketJourney({
        entryId,
        memberName: "Suresh Patel",
        txType: "Cash Deposit",
        amount: 3500,
        direction: "credit",
        utr,
      });
    },
    [triggerPacketJourney]
  );

  // Handle Voice Entry Commit
  const handleCommitVoiceEntry = useCallback(
    (parsed: ParsedVoiceEntry) => {
      const utr = generateMockUTR();
      const entryId = `voice-${Date.now()}`;
      const newEntry: DigitalEntry = {
        id: entryId,
        source: "voice",
        memberId: parsed.member.id,
        memberName: parsed.member.name,
        passbookId: parsed.member.passbookId,
        txType: parsed.txType,
        amount: parsed.amount,
        direction: parsed.direction,
        status: "settled",
        utr,
        timestamp: nowTime(),
        rawTranscript: parsed.rawText,
      };

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === parsed.member.id
            ? {
                ...m,
                balance:
                  parsed.direction === "debit"
                    ? Math.max(0, m.balance - parsed.amount)
                    : m.balance + parsed.amount,
                lastUpdated: "Just now",
              }
            : m
        ),
        entries: [newEntry, ...prev.entries],
      }));

      triggerPacketJourney({
        entryId,
        memberName: parsed.member.name,
        txType: parsed.txType,
        amount: parsed.amount,
        direction: parsed.direction,
        utr,
      });
    },
    [triggerPacketJourney]
  );

  const handleResetLedgerOnly = () => {
    setState((prev) => ({
      ...prev,
      scannedRowIds: [],
      resolvedRowIds: [],
    }));
  };

  const handleResetDemo = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    const fresh = getInitialState();
    setState(fresh);
    setJourney(null);
    setLastSettledUtr("AXIS26362819874");
    setMode("desk");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleIssueToken = () => {
    const token = `S-${String(state.nextTokenNumber).padStart(2, "0")}`;
    setState((prev) => ({
      ...prev,
      nextTokenNumber: prev.nextTokenNumber + 1,
    }));
    return token;
  };

  const handleReplayPacket = () => {
    const target = state.entries.find((e) => e.status === "settled") ?? state.entries[0];
    triggerPacketJourney({
      entryId: `replay-${Date.now()}`,
      memberName: target?.memberName ?? "Lakshmi Amma",
      txType: target?.txType ?? "Pension Credit",
      amount: target?.amount ?? 1500,
      direction: target?.direction ?? "credit",
      utr: generateMockUTR(),
    });
  };

  const settledEntries = state.entries.filter((e) => e.status === "settled");
  const totalSettledToday = settledEntries.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-slate-900">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F3]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-200">
              <Landmark className="h-4 w-4" />
            </div>
            <h1 className="font-serif text-xl font-bold tracking-tight text-slate-900 leading-none">
              CoopConnect
            </h1>
          </div>

          <div className="flex items-center rounded-full border border-stone-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setMode("desk")}
              className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === "desk" ? "text-amber-100" : "text-stone-600 hover:text-slate-900"
              }`}
            >
              {mode === "desk" && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-slate-900"
                />
              )}
              <BookOpen className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Magic Desk</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("senior")}
              className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === "senior" ? "text-white" : "text-stone-600 hover:text-slate-900"
              }`}
            >
              {mode === "senior" && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-emerald-600"
                />
              )}
              <HeartHandshake className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Senior Express</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-stone-500 transition hover:bg-stone-200/60 hover:text-slate-900"
            title="Reset demo data"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <AnimatePresence mode="wait">
          {mode === "desk" ? (
            <motion.div
              key="desk-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-7 pb-20"
            >
              {/* Clean One-Line Intro */}
              <div>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900">
                  Paper to Digital, in Seconds.
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Scan handwritten village ledgers, speak entries, and settle directly via Axis Bank.
                </p>
              </div>

              {/* Signature Feature 3: Live 3-Node Waiter & Kitchen Highway */}
              <WaiterKitchenFlow
                journey={journey}
                lastSettledUtr={lastSettledUtr}
                totalSettledToday={totalSettledToday}
                settledCount={settledEntries.length}
                onReplay={handleReplayPacket}
              />

              {/* Signature Features 1 & 2 Side-by-Side Workspace */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
                <div className="xl:col-span-7">
                  <MagicLensScanner
                    scannedRowIds={state.scannedRowIds}
                    resolvedRowIds={state.resolvedRowIds}
                    onRowScanned={handleRowScanned}
                    onResolveAnomaly={handleResolveAnomaly}
                    onResetLedger={handleResetLedgerOnly}
                    onUploadedImageScan={handleUploadedImageScan}
                  />
                </div>
                <div className="xl:col-span-5 xl:sticky xl:top-24">
                  <BoloToLedger
                    members={state.members}
                    onCommitVoiceEntry={handleCommitVoiceEntry}
                  />
                </div>
              </div>

              {/* Digital Passbooks & Stamped Voucher Vault */}
              <MemberVaultStrip
                members={state.members}
                entries={state.entries}
                onOpenMemberInSeniorMode={(id) => {
                  setSelectedSeniorId(id);
                  setMode("senior");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </motion.div>
          ) : (
            <SeniorExpressMode
              key="senior-view"
              members={state.members}
              entries={state.entries}
              selectedMemberId={selectedSeniorId}
              onSelectMember={setSelectedSeniorId}
              nextTokenNumber={state.nextTokenNumber}
              onIssueToken={handleIssueToken}
              onBackToDesk={() => setMode("desk")}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Signature Feature 5: Floating Pitch Demo Race */}
      <PitchDemoRace
        isOpen={isRaceOpen}
        onToggle={() => setIsRaceOpen((v) => !v)}
        onJumpToSenior={() => {
          setSelectedSeniorId("m-lakshmi");
          setMode("senior");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
