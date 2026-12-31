"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, ArrowUpRight, CheckCircle2, Send } from "lucide-react";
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
      }, idx * 120);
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
        setSpeechNotice("Mic unavailable — tap a demo phrase below.");
      };
      recognition.onend = () => setIsListening(false);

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
    setTimeout(() => setJustSynced(false), 3000);
  };

  const waveBars = [0.4, 0.9, 0.65, 1, 0.55, 0.85, 0.5, 0.95, 0.6, 0.8];

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.08)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold text-slate-900">
          Voice Entry
        </h2>

        <div className="flex items-center rounded-full border border-stone-200 bg-[#FAF8F3] p-0.5">
          {[
            { id: "en-IN", label: "EN" },
            { id: "kn-IN", label: "ಕನ್ನಡ" },
            { id: "hi-IN", label: "हिन्दी" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLang(item.id as VoiceLang)}
              className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${
                lang === item.id
                  ? "bg-slate-900 text-amber-100"
                  : "text-stone-500 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mic + Waveform */}
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-[#FAF8F3] py-6 px-4">
        <div className="relative">
          {isListening && (
            <motion.span
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-emerald-400"
            />
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={toggleMic}
            className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full transition-colors shadow-lg ${
              isListening
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-amber-200 hover:bg-slate-800"
            }`}
          >
            {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </motion.button>
        </div>

        <div className="flex h-6 items-center justify-center gap-1">
          {waveBars.map((h, i) => (
            <motion.span
              key={i}
              className={`w-1 rounded-full ${isListening ? "bg-emerald-600" : "bg-stone-300"}`}
              animate={
                isListening
                  ? { height: [6, Math.round(h * 22), 5, Math.round(h * 18)] }
                  : { height: 5 }
              }
              transition={
                isListening
                  ? { duration: 0.5 + (i % 3) * 0.1, repeat: Infinity, repeatType: "reverse" }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>

        <p className="text-xs text-stone-500">
          {isListening ? "Listening..." : "Tap mic or try a sample below"}
        </p>

        {speechNotice && (
          <p className="text-[11px] font-medium text-amber-800">{speechNotice}</p>
        )}
      </div>

      {/* Clean Sample Chips */}
      <div className="flex flex-col gap-1.5">
        {VOICE_DEMO_CHIPS.slice(0, 3).map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => simulateVoicePhrase(chip.transcript)}
            className="group flex items-center justify-between rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-amber-400 hover:bg-amber-50/50"
          >
            <span className="truncate">&ldquo;{chip.label}&rdquo;</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-400 group-hover:text-amber-700" />
          </button>
        ))}
      </div>

      {/* Transcript + Parsed Output */}
      <AnimatePresence mode="wait">
        {transcript && (
          <motion.div
            key="transcript"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl bg-amber-50/80 px-3.5 py-2.5 text-sm italic font-serif text-slate-800"
          >
            &ldquo;{transcript}&rdquo;
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {parsed && (
          <motion.div
            key="parsed"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3 rounded-xl border border-emerald-300 bg-emerald-50/60 p-3.5"
          >
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-500">
                  Member
                </span>
                <p className="font-semibold text-slate-900 truncate">{parsed.member.name}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-500">
                  Amount
                </span>
                <p
                  className={`font-mono font-bold ${
                    parsed.direction === "debit" ? "text-rose-700" : "text-emerald-700"
                  }`}
                >
                  {parsed.direction === "debit" ? "−" : "+"}
                  {formatINR(parsed.amount)}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-500">
                  Type
                </span>
                <p className="font-semibold text-slate-900 truncate">{parsed.txType}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-500">
                  Account
                </span>
                <p className="font-mono font-semibold text-slate-700 truncate">
                  {parsed.member.passbookId}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSync}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              {justSynced ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Synced to Axis Bank
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Sync via CoopPay Plug
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
