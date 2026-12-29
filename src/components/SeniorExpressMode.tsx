"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  Printer,
  CalendarClock,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  X,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { CoopMember, DigitalEntry } from "@/lib/types";
import { formatINR } from "@/lib/seedData";

interface SeniorExpressModeProps {
  members: CoopMember[];
  entries: DigitalEntry[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  nextTokenNumber: number;
  onIssueToken: () => string;
  onBackToDesk: () => void;
}

type LangCode = "en" | "kn" | "hi";

function buildGreetingScript(member: CoopMember, lang: LangCode): string {
  const balance = member.balance.toLocaleString("en-IN");
  const fd = member.fdAmount ? member.fdAmount.toLocaleString("en-IN") : null;
  const nextDate = member.nextPensionDate ?? "5th January 2027";
  const fdDate = member.fdMaturityDate ?? "18th August 2027";

  if (lang === "kn") {
    return `ನಮಸ್ಕಾರ ${member.nameKn}. ಶ್ರೀ ಬಸವೇಶ್ವರ ಸಹಕಾರಿ ಬ್ಯಾಂಕ್‌ಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಖಾತೆಯ ಪ್ರಸ್ತುತ ಶಿಲ್ಕು ${balance} ರೂಪಾಯಿಗಳು. ನಿಮ್ಮ ಮುಂದಿನ ಪಿಂಚಣಿ ದಿನಾಂಕ ${nextDate}.${
      fd ? ` ನಿಮ್ಮ ನಿಶ್ಚಿತ ಠೇವಣಿ ${fd} ರೂಪಾಯಿಗಳು, ಮುಕ್ತಾಯ ದಿನಾಂಕ ${fdDate}.` : ""
    } ಧನ್ಯವಾದಗಳು.`;
  }
  if (lang === "hi") {
    return `नमस्ते ${member.nameHi}. श्री बसवेश्वर सहकारी बैंक में आपका स्वागत है. आपके खाते में वर्तमान शेष राशि ${balance} रुपये है. आपकी अगली पेंशन तिथि ${nextDate} है.${
      fd ? ` आपकी एफडी राशि ${fd} रुपये है, जो ${fdDate} को परिपक्व होगी.` : ""
    } धन्यवाद.`;
  }
  return `Namaskara ${member.name}. Welcome to Shree Basaveshwara Cooperative Bank. Your verified passbook balance is ${balance} rupees.${
    member.nextPensionDate
      ? ` Your next pension credit is scheduled on ${nextDate}.`
      : ""
  }${
    fd ? ` Your Fixed Deposit of ${fd} rupees matures on ${fdDate}.` : ""
  } All entries are verified by Axis Bank.`;
}

export default function SeniorExpressMode({
  members,
  entries,
  selectedMemberId,
  onSelectMember,
  nextTokenNumber,
  onIssueToken,
  onBackToDesk,
}: SeniorExpressModeProps) {
  const [lang, setLang] = useState<LangCode>("en");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeCaption, setActiveCaption] = useState<string | null>(null);
  const [printedSlip, setPrintedSlip] = useState<{
    token: string;
    time: string;
    utr: string;
    member: CoopMember;
  } | null>(null);

  const seniorFirstMembers = [...members].sort((a, b) =>
    a.role === "senior" && b.role !== "senior" ? -1 : a.role !== "senior" && b.role === "senior" ? 1 : 0
  );

  const member =
    members.find((m) => m.id === selectedMemberId) ?? seniorFirstMembers[0];

  const memberEntries = entries
    .filter((e) => e.memberId === member.id)
    .slice(0, 3);

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (overrideLang?: LangCode) => {
    const activeLang = overrideLang ?? lang;
    const text = buildGreetingScript(member, activeLang);
    setActiveCaption(text);

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 4500);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const targetLocale =
      activeLang === "kn" ? "kn-IN" : activeLang === "hi" ? "hi-IN" : "en-IN";
    utter.lang = targetLocale;
    utter.rate = activeLang === "en" ? 0.92 : 0.9;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const bestVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(activeLang === "en" ? "en" : activeLang)
      );
    if (bestVoice) utter.voice = bestVoice;

    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utter);
  };

  const handlePrintSlip = () => {
    const token = onIssueToken();
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const latestUtr =
      memberEntries[0]?.utr ?? `AXIS26362${Math.floor(100000 + Math.random() * 899999)}`;

    setPrintedSlip({
      token,
      time: timeStr,
      utr: latestUtr,
      member,
    });
  };

  const displayName =
    lang === "kn" ? member.nameKn : lang === "hi" ? member.nameHi : member.name;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-20"
    >
      {/* Top Friendly Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBackToDesk();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Magic Desk
        </button>

        {/* Big accessible Language Switcher */}
        <div className="flex items-center gap-1 rounded-2xl border-2 border-stone-300 bg-[#F3EEE3] p-1">
          {[
            { id: "en", label: "English" },
            { id: "kn", label: "ಕನ್ನಡ" },
            { id: "hi", label: "हिन्दी" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                const next = item.id as LangCode;
                setLang(next);
                if (isSpeaking) handleSpeak(next);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                lang === item.id
                  ? "bg-slate-900 text-amber-100 shadow-md"
                  : "text-stone-700 hover:bg-white/70"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Member Quick Picker */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] font-bold uppercase tracking-wider text-stone-500">
          At Counter:
        </span>
        {seniorFirstMembers.slice(0, 5).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              stopSpeech();
              setActiveCaption(null);
              onSelectMember(m.id);
            }}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition ${
              m.id === member.id
                ? "border-amber-600 bg-amber-50 text-slate-900 shadow-sm"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
            }`}
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: m.accentColor }}
            >
              {m.avatarInitials}
            </span>
            <span>{m.name}</span>
          </button>
        ))}
      </div>

      {/* GIANT PHYSICAL-STYLE PASSBOOK CARD */}
      <div className="overflow-hidden rounded-[26px] border-4 border-[#1B3A4B]/90 bg-[#FFFEFA] shadow-[0_30px_60px_-24px_rgba(15,23,42,0.3)]">
        {/* Classic Indian Cooperative Bank Passbook Cover Header */}
        <div className="relative bg-gradient-to-r from-[#102A43] via-[#1B3A4B] to-[#0F4C5C] px-6 py-5 text-amber-50 sm:px-8 sm:py-6">
          <div className="absolute right-6 top-5 hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
            <ShieldCheck className="h-4 w-4" />
            Axis Bank Verified
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/70 bg-amber-400/15 text-amber-200">
              <Landmark className="h-7 w-7" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300/90">
                Senior Express Desk · Digital Passbook
              </p>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {displayName}
              </h2>
              <p className="mt-0.5 text-sm text-sky-100/85">
                {member.village} Branch · Passbook{" "}
                <strong className="font-mono text-amber-200">{member.passbookId}</strong> ·{" "}
                {member.accountType}
              </p>
            </div>
          </div>
        </div>

        {/* Opened Passbook Page Content */}
        <div className="paper-grain grid grid-cols-1 gap-6 bg-[#FAF8F3] p-6 sm:grid-cols-3 sm:p-8">
          {/* Primary Giant Pension Balance */}
          <div className="sm:col-span-2 flex flex-col justify-between rounded-2xl border-2 border-emerald-600/30 bg-white p-6 shadow-sm">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-800">
                {member.role === "senior"
                  ? "Available Pension & Savings Balance"
                  : "Current Verified Account Balance"}
              </p>
              <p className="mt-2 font-mono text-5xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-6xl">
                {formatINR(member.balance)}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-medium text-emerald-800">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Up to date as of {member.lastUpdated}
              </span>
              {member.pensionAmount && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-amber-900">
                  Monthly Pension: {formatINR(member.pensionAmount)}
                </span>
              )}
            </div>
          </div>

          {/* Right Dates Column */}
          <div className="flex flex-col gap-3">
            <div className="flex-1 rounded-2xl border-2 border-amber-500/30 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-900">
                <CalendarClock className="h-4 w-4 text-amber-700" />
                Next Pension Date
              </div>
              <p className="mt-1.5 font-serif text-2xl font-bold text-slate-900">
                {member.nextPensionDate ?? "05 Jan 2027"}
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                Auto-credit via DBT + RBI Rails
              </p>
            </div>

            <div className="flex-1 rounded-2xl border-2 border-blue-900/15 bg-white p-4">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <Sparkles className="h-4 w-4 text-blue-900" />
                FD Maturity
              </div>
              <p className="mt-1.5 font-serif text-xl font-bold text-slate-900">
                {member.fdAmount ? formatINR(member.fdAmount) : "No Active FD"}
              </p>
              <p className="mt-0.5 text-xs text-stone-600">
                {member.fdMaturityDate
                  ? `Matures on ${member.fdMaturityDate}`
                  : "Ask desk to open FD"}
              </p>
            </div>
          </div>

          {/* Recent Passbook Stamp Lines */}
          <div className="sm:col-span-3 rounded-2xl border border-stone-200 bg-white p-5">
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Latest Stamped Passbook Entries
            </p>
            {memberEntries.length === 0 ? (
              <p className="text-sm text-stone-500">
                No new digital entries yet today. Scan the ledger or use voice entry to update!
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {memberEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-semibold text-slate-900">
                          {entry.txType}
                        </span>
                        <span className="ml-2 font-mono text-xs text-stone-500">
                          {entry.timestamp} · UTR {entry.utr}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-base font-bold tabular-nums ${
                        entry.direction === "debit"
                          ? "text-rose-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {entry.direction === "debit" ? "−" : "+"}
                      {formatINR(entry.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* GIANT 1-TAP ACTION BUTTONS */}
        <div className="grid grid-cols-1 gap-4 border-t-2 border-stone-200 bg-[#F3EEE3]/80 p-6 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => (isSpeaking ? stopSpeech() : handleSpeak())}
            className={`flex items-center justify-center gap-3 rounded-2xl px-6 py-5 text-lg font-bold shadow-lg transition active:scale-[0.98] ${
              isSpeaking
                ? "bg-amber-600 text-white shadow-amber-600/30"
                : "bg-slate-900 text-amber-100 hover:bg-slate-800 shadow-slate-900/25"
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-6 w-6 animate-pulse" />
                Stop Reading Aloud
              </>
            ) : (
              <>
                <Volume2 className="h-6 w-6 text-amber-300" />
                Read Balance Aloud (
                {lang === "kn" ? "ಕನ್ನಡ" : lang === "hi" ? "हिन्दी" : "EN"})
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrintSlip}
            className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-6 py-5 text-lg font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Printer className="h-6 w-6" />
            Print Token Slip (Next: S-{String(nextTokenNumber).padStart(2, "0")})
          </button>
        </div>
      </div>

      {/* Live Spoken Transcript Caption Bubble (great for muted demo laptops!) */}
      <AnimatePresence>
        {activeCaption && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-start gap-3 rounded-2xl border-2 border-amber-400/70 bg-amber-50 p-5 shadow-md"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
              <Volume2 className={`h-5 w-5 ${isSpeaking ? "animate-bounce" : ""}`} />
            </div>
            <div className="flex-1">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                {isSpeaking ? "Speaking now..." : "Audio readout caption"}
              </p>
              <p className="mt-1 font-serif text-lg leading-relaxed text-slate-900">
                &ldquo;{activeCaption}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setActiveCaption(null);
              }}
              className="rounded-lg p-1 text-stone-500 hover:bg-amber-200/50"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* THERMAL PRINTER SLIP ANIMATION (Slides out from bottom of screen) */}
      <AnimatePresence>
        {printedSlip && (
          <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-center justify-end pointer-events-none px-4 pb-0">
            {/* Backdrop click hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPrintedSlip(null)}
              className="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] pointer-events-auto"
            />

            {/* Thermal Receipt Paper emerging upward from metallic lip */}
            <div className="relative z-10 flex w-full max-w-[330px] flex-col items-center pointer-events-auto">
              {/* Sliding Receipt Body */}
              <motion.div
                initial={{ y: 380, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 400, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 110,
                  damping: 18,
                  mass: 1.1,
                }}
                className="printable-receipt receipt-bottom relative w-[296px] bg-[#FFFDF7] px-5 pt-5 pb-9 font-mono text-slate-900 shadow-2xl border-x border-t border-stone-300"
              >
                <button
                  type="button"
                  onClick={() => setPrintedSlip(null)}
                  className="absolute right-2.5 top-2.5 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-slate-900 print:hidden"
                  title="Tear off slip"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="text-center border-b border-dashed border-stone-400 pb-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-600">
                    CoopConnect · Senior Express
                  </p>
                  <p className="mt-0.5 text-xs font-bold">
                    Shree Basaveshwara PACS
                  </p>
                  <p className="text-[10px] text-stone-500">
                    Mandya Branch · 28 Dec 2026 · {printedSlip.time}
                  </p>
                </div>

                <div className="my-4 rounded-xl border-2 border-slate-900 bg-slate-900/5 py-3 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-stone-600">
                    Priority Token Number
                  </p>
                  <p className="mt-0.5 text-5xl font-black tracking-tight text-slate-900">
                    {printedSlip.token}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-emerald-700">
                    Counter #1 · No Queue Wait
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] border-b border-dashed border-stone-400 pb-3">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Member:</span>
                    <span className="font-bold">{printedSlip.member.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Passbook:</span>
                    <span className="font-bold">{printedSlip.member.passbookId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Balance:</span>
                    <span className="font-bold">
                      {formatINR(printedSlip.member.balance)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Next Pension:</span>
                    <span className="font-bold">
                      {printedSlip.member.nextPensionDate ?? "05 Jan 2027"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Axis UTR:</span>
                    <span className="font-bold text-emerald-800">
                      {printedSlip.utr}
                    </span>
                  </div>
                </div>

                {/* Tactile Fake Thermal Barcode */}
                <div className="mt-3 flex flex-col items-center">
                  <div className="flex h-8 w-44 items-stretch justify-between">
                    {[2, 1, 3, 1, 2, 2, 1, 3, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2, 3, 1].map(
                      (w, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-900"
                          style={{ width: `${w * 1.6}px` }}
                        />
                      )
                    )}
                  </div>
                  <p className="mt-1.5 text-[9px] text-stone-500">
                    ** AXIS BANK RBI VERIFIED · NO CUSTODY **
                  </p>
                </div>

                <div className="mt-4 flex gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 rounded-lg border border-stone-300 bg-white py-2 text-[10px] font-bold uppercase tracking-wider text-slate-800 hover:bg-stone-100"
                  >
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintedSlip(null)}
                    className="flex-1 rounded-lg bg-slate-900 py-2 text-[10px] font-bold uppercase tracking-wider text-amber-100 hover:bg-slate-800"
                  >
                    Tear Off Slip
                  </button>
                </div>
              </motion.div>

              {/* Dark Metallic Thermal Printer Slot Lip */}
              <div className="relative z-20 -mt-2 h-6 w-full rounded-t-2xl bg-gradient-to-b from-slate-800 via-slate-900 to-black shadow-2xl flex items-center justify-center border-t border-slate-600/60 print:hidden">
                <div className="h-1.5 w-[280px] rounded-full bg-black/80 shadow-inner" />
                <span className="absolute right-4 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
