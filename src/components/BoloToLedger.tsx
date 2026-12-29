"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Sparkles,
  ArrowUpRight,
  User,
  IndianRupee,
  Tag,
  BookOpenCheck,
  CheckCircle2,
  Send,
} from "lucide-react";
import { CoopMember } from "@/lib/types";
import { VOICE_DEMO_CHIPS, formatINR } from "@/lib/seedData";
import { ParsedVoiceEntry, parseVoiceTranscript } from "@/lib/voiceParser";

interface BoloToLedgerProps {
  members: CoopMember[];
  onCommitVoiceEntry: (parsed: ParsedVoiceEntry) => void;
}

type VoiceLang = "en-IN" | "kn-IN" | "hi-IN";

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function BoloToLedger({
  members,
  onCommitVoiceEntry,
}: BoloToLedgerProps) {
  const [lang, setLang] = useState<VoiceLang>("en-IN");
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState<ParsedVoiceEntry | null>(null);
  const [justSynced, setJustSynced] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const simulateVoicePhrase = (phrase: string) => {
    setSpeechNotice(null);
    setJustSynced(false);
    setIsListening(true);
    setTranscript("");
    setParsed(null);

    const words = phrase.split(" ");
    let current = "";
    words.forEach((word, idx) => {
      setTimeout(() => {
        current = current ? `${current} ${word}` : word;
        setTranscript(current);
        if (idx === words.length - 1) {
          setIsListening(false);
          setParsed(parseVoiceTranscript(phrase, members));
        }
      }, idx * 140);
    });
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setJustSynced(false);
    setSpeechNotice(null);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechNotice(
        "Browser Web Speech API unavailable — running instant simulated demo phrase."
      );
      simulateVoicePhrase(VOICE_DEMO_CHIPS[0].transcript);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript;
        }
        setTranscript(text);
        if (text.trim().length > 4) {
          setParsed(parseVoiceTranscript(text, members));
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setSpeechNotice(
          "Mic permission denied or unavailable — tap any demo voice chip below!"
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      setTranscript("");
      recognition.start();
    } catch {
      setIsListening(false);
      simulateVoicePhrase(VOICE_DEMO_CHIPS[0].transcript);
    }
  };

  const handleSync = () => {
    if (!parsed) return;
    onCommitVoiceEntry(parsed);
    setJustSynced(true);
    setTimeout(() => setJustSynced(false), 3200);
  };

  const waveBars = [0.4, 0.9, 0.65, 1, 0.55, 0.85, 0.5, 0.95, 0.6, 0.8, 0.45, 0.75];

  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border border-stone-300/80 bg-[#FFFEFA] p-5 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.14)] paper-grain">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            <Mic className="h-3 w-3" />
            Feature 02 · Voice-First
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold tracking-tight text-slate-900">
            Bolo-to-Ledger
          </h2>
          <p className="text-xs text-stone-600">
            Speak naturally in local languages. Instant passbook entry + Axis Bank sync.
          </p>
        </div>

        {/* Language Pills */}
        <div className="flex items-center rounded-lg border border-stone-200 bg-[#FAF8F3] p-0.5">
          {[
            { id: "en-IN", label: "EN" },
            { id: "kn-IN", label: "ಕನ್ನಡ" },
            { id: "hi-IN", label: "हिन्दी" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLang(item.id as VoiceLang)}
              className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition ${
                lang === item.id
                  ? "bg-slate-900 text-amber-100 shadow-xs"
                  : "text-stone-600 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prominent Push-to-Talk Mic + Live Waveform */}
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-stone-200/90 bg-gradient-to-b from-[#FAF8F3] to-[#F3EEE3]/70 p-5">
        <div className="relative">
          {isListening && (
            <>
              <motion.span
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 1.65, opacity: 0 }}
                transition={{ duration: 1.3, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-amber-400"
              />
              <motion.span
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 1.3, delay: 0.35, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-emerald-400"
              />
            </>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={toggleMic}
            className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-4 transition-all shadow-xl ${
              isListening
                ? "border-emerald-200 bg-emerald-600 text-white shadow-emerald-600/40"
                : "border-amber-200/80 bg-slate-900 text-amber-200 hover:bg-slate-800 shadow-slate-900/25"
            }`}
          >
            {isListening ? (
              <MicOff className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
          </motion.button>
        </div>

        {/* Live Animated Waveform */}
        <div className="flex h-8 items-center justify-center gap-1">
          {waveBars.map((h, i) => (
            <motion.span
              key={i}
              className={`w-1.5 rounded-full ${
                isListening ? "bg-emerald-600" : "bg-amber-600/35"
              }`}
              animate={
                isListening
                  ? {
                      height: [8, Math.round(h * 30), 6, Math.round(h * 22)],
                    }
                  : { height: 6 }
              }
              transition={
                isListening
                  ? {
                      duration: 0.55 + (i % 3) * 0.12,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }
                  : { duration: 0.25 }
              }
            />
          ))}
        </div>

        <p className="text-center font-mono text-[10.5px] font-semibold uppercase tracking-wider text-stone-500">
          {isListening
            ? "Listening live... speak member, amount & purpose"
            : "Tap microphone or pick a demo voice chip"}
        </p>

        {speechNotice && (
          <p className="text-center text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
            {speechNotice}
          </p>
        )}
      </div>

      {/* Clickable Simulated Voice Chips for Instant Pitch Demos */}
      <div>
        <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Instant Demo Phrases
        </p>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {VOICE_DEMO_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => simulateVoicePhrase(chip.transcript)}
              className="group flex items-center justify-between gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-left text-[11px] font-medium text-slate-700 transition hover:border-amber-500/70 hover:bg-amber-50/70"
            >
              <span className="truncate">&ldquo;{chip.label}&rdquo;</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-400 transition group-hover:text-amber-700" />
            </button>
          ))}
        </div>
      </div>

      {/* Live Spoken Transcript Box */}
      <AnimatePresence mode="wait">
        {transcript && (
          <motion.div
            key="transcript"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-amber-300/70 bg-amber-50/60 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3 w-3" />
              Heard Transcript
            </div>
            <p className="mt-1 font-serif text-[15px] italic text-slate-900">
              &ldquo;{transcript}&rdquo;
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-Parsed Structured Fields */}
      <AnimatePresence mode="wait">
        {parsed && (
          <motion.div
            key="parsed-card"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-auto rounded-xl border-2 border-emerald-500/45 bg-emerald-50/60 p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Auto-Extracted Fields
              </span>
              <span className="rounded-full bg-emerald-200/70 px-2 py-0.5 font-mono text-[9.5px] font-bold text-emerald-900">
                {parsed.confidence}% match
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-emerald-600/15 bg-white p-2">
                <span className="flex items-center gap-1 font-mono text-[9.5px] text-stone-500 uppercase">
                  <User className="h-2.5 w-2.5" /> Member
                </span>
                <p className="mt-0.5 font-semibold text-slate-900 truncate">
                  {parsed.member.name}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-600/15 bg-white p-2">
                <span className="flex items-center gap-1 font-mono text-[9.5px] text-stone-500 uppercase">
                  <IndianRupee className="h-2.5 w-2.5" /> Amount
                </span>
                <p
                  className={`mt-0.5 font-mono font-bold tabular-nums ${
                    parsed.direction === "debit"
                      ? "text-rose-700"
                      : "text-emerald-700"
                  }`}
                >
                  {parsed.direction === "debit" ? "−" : "+"}
                  {formatINR(parsed.amount)}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-600/15 bg-white p-2">
                <span className="flex items-center gap-1 font-mono text-[9.5px] text-stone-500 uppercase">
                  <Tag className="h-2.5 w-2.5" /> Type
                </span>
                <p className="mt-0.5 font-semibold text-slate-900 truncate">
                  {parsed.txType}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-600/15 bg-white p-2">
                <span className="flex items-center gap-1 font-mono text-[9.5px] text-stone-500 uppercase">
                  <BookOpenCheck className="h-2.5 w-2.5" /> Account
                </span>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-slate-700 truncate">
                  {parsed.member.passbookId}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSync}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700"
            >
              {justSynced ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Passbook Updated &amp; Sent to Axis Bank!
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Confirm &amp; Sync via CoopPay Plug
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
