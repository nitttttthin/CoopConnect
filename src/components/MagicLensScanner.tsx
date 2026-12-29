"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScanLine,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  FileImage,
  X,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { LEDGER_SOURCE_ROWS, formatINR } from "@/lib/seedData";
import { LedgerSourceRow } from "@/lib/types";

interface MagicLensScannerProps {
  scannedRowIds: string[];
  resolvedRowIds: string[];
  onRowScanned: (row: LedgerSourceRow) => void;
  onResolveAnomaly: (row: LedgerSourceRow) => void;
  onResetLedger: () => void;
  onUploadedImageScan: (fileName: string) => void;
}

export default function MagicLensScanner({
  scannedRowIds,
  resolvedRowIds,
  onRowScanned,
  onResolveAnomaly,
  onResetLedger,
  onUploadedImageScan,
}: MagicLensScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Lens position in percentage (0..100)
  const [lensPct, setLensPct] = useState<number>(6);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoSweeping, setIsAutoSweeping] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [uploadScanned, setUploadScanned] = useState(false);

  const scannedRef = useRef<Set<string>>(new Set(scannedRowIds));
  useEffect(() => {
    scannedRef.current = new Set(scannedRowIds);
  }, [scannedRowIds]);

  const checkRowsUnderLens = useCallback(
    (pct: number) => {
      if (uploadedUrl) {
        if (pct > 82 && !uploadScanned && uploadedName) {
          setUploadScanned(true);
          onUploadedImageScan(uploadedName);
        }
        return;
      }
      // Header occupies roughly top 11%, rows occupy 11% -> 96%
      const startPct = 14;
      const endPct = 95;
      const total = LEDGER_SOURCE_ROWS.length;
      LEDGER_SOURCE_ROWS.forEach((row, index) => {
        const threshold = startPct + ((index + 0.55) / total) * (endPct - startPct);
        if (pct >= threshold && !scannedRef.current.has(row.id)) {
          scannedRef.current.add(row.id);
          onRowScanned(row);
        }
      });
    },
    [onRowScanned, uploadedUrl, uploadScanned, uploadedName, onUploadedImageScan]
  );

  const updateLensFromClientY = useCallback(
    (clientY: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const rawPct = ((clientY - rect.top) / rect.height) * 100;
      const clamped = Math.max(4, Math.min(96, rawPct));
      setLensPct(clamped);
      checkRowsUnderLens(clamped);
    },
    [checkRowsUnderLens]
  );

  // Pointer drag handlers
  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: PointerEvent) => {
      e.preventDefault();
      updateLensFromClientY(e.clientY);
    };
    const handleUp = () => setIsDragging(false);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [isDragging, updateLensFromClientY]);

  // Auto-Sweep animation for effortless pitch demos
  const handleAutoSweep = () => {
    if (isAutoSweeping) return;
    setIsAutoSweeping(true);
    const start = lensPct >= 90 ? 5 : lensPct;
    if (lensPct >= 90) {
      setLensPct(5);
    }
    const startTime = performance.now();
    const duration = 3100;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Smooth ease-in-out curve
      const eased =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const next = start + (96 - start) * eased;
      setLensPct(next);
      checkRowsUnderLens(next);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setIsAutoSweeping(false);
      }
    };
    requestAnimationFrame(tick);
  };

  const handleReset = () => {
    setIsAutoSweeping(false);
    setLensPct(6);
    setUploadScanned(false);
    scannedRef.current = new Set();
    onResetLedger();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setUploadedName(file.name);
    setUploadScanned(false);
    setLensPct(8);
  };

  const clearUpload = () => {
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(null);
    setUploadedName(null);
    setUploadScanned(false);
    setLensPct(6);
  };

  const scannedCount = scannedRowIds.length;
  const anomalyCount = LEDGER_SOURCE_ROWS.filter(
    (r) =>
      r.anomaly &&
      scannedRowIds.includes(r.id) &&
      !resolvedRowIds.includes(r.id)
  ).length;

  return (
    <div className="flex flex-col gap-3">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/25 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
            <ScanLine className="h-3 w-3" />
            Feature 01 · Live X-Ray OCR
          </div>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-slate-900">
            The &ldquo;Magic Lens&rdquo; Ledger Scanner
          </h2>
          <p className="text-xs text-stone-600">
            Slide the brass laser lens down the stitched village register to watch fountain-pen handwriting transform into verified Axis Bank chips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoSweep}
            disabled={isAutoSweeping}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-amber-100 shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Zap className={`h-3.5 w-3.5 text-amber-400 ${isAutoSweeping ? "animate-pulse" : ""}`} />
            {isAutoSweeping ? "Scanning Ledger..." : "Auto-Sweep Lens"}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-amber-500/60 hover:bg-amber-50/60"
          >
            <Upload className="h-3.5 w-3.5 text-stone-500" />
            Upload Photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium text-stone-600 transition hover:bg-stone-100"
            title="Reset Ledger Page"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Status strip */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 font-medium text-slate-700">
          <Sparkles className="h-3 w-3 text-amber-600" />
          Digitized:{" "}
          <strong className="font-mono text-slate-900">
            {scannedCount}/{LEDGER_SOURCE_ROWS.length}
          </strong>
        </span>
        {anomalyCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 animate-pulse">
            <AlertTriangle className="h-3 w-3" />
            {anomalyCount} ink {anomalyCount === 1 ? "anomaly" : "anomalies"} flagged
          </span>
        )}
        {scannedCount === LEDGER_SOURCE_ROWS.length && anomalyCount === 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Full folio verified &amp; synced to Axis Bank
          </span>
        )}
        {uploadedName && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300 bg-blue-50 px-2.5 py-1 font-medium text-blue-900">
            <FileImage className="h-3 w-3" />
            {uploadedName}
            <button onClick={clearUpload} className="ml-1 hover:text-red-700">
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
      </div>

      {/* Physical Stitched Ledger Book */}
      <div className="relative flex overflow-hidden rounded-2xl border-2 border-[#6D4C41]/40 shadow-[0_24px_48px_-22px_rgba(62,39,35,0.42)]">
        {/* Leather Cloth Spine */}
        <div className="ledger-spine relative flex w-5 shrink-0 flex-col items-center justify-around py-8 sm:w-7">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-2.5 w-2.5 rounded-full border border-amber-200/40 bg-[#2C1A16] shadow-inner"
            />
          ))}
        </div>

        {/* Paper Canvas Container (Interactive Drag Surface) */}
        <div
          ref={containerRef}
          className="ledger-paper paper-grain relative flex-1 select-none touch-none min-h-[520px] sm:min-h-[540px]"
          onClick={(e) => {
            if (!isAutoSweeping && (e.target as HTMLElement).closest("button") === null) {
              updateLensFromClientY(e.clientY);
            }
          }}
        >
          {/* Ledger Page Masthead */}
          <div className="flex items-center justify-between border-b-2 border-red-800/30 px-4 py-3 pl-[72px] sm:px-6 sm:pl-[82px]">
            <div>
              <p className="font-serif text-sm font-bold tracking-wide text-slate-900 sm:text-base">
                Shree Basaveshwara PACS — Daily Cash &amp; Thrift Register
              </p>
              <p className="font-mono text-[10px] text-stone-500">
                Mandya Taluk · Reg. No. KA/MND/1974/042 · Handwritten Daybook
              </p>
            </div>
            <div className="text-right font-mono text-[10px] text-stone-600">
              <div className="font-bold text-red-800/80">Folio No. 47</div>
              <div>28 Dec 2026</div>
            </div>
          </div>

          {/* Real Uploaded Image Mode OR Seeded Vintage Handwritten Entries */}
          {uploadedUrl ? (
            <div className="relative h-[470px] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedUrl}
                alt="Uploaded ledger photo"
                className="h-full w-full object-contain bg-[#FBF6E9]"
              />
              {/* X-Ray digitized veil above the lens */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden border-b-2 border-emerald-500 bg-slate-950/35 backdrop-blur-[1.5px] transition-[height] duration-75"
                style={{ height: `${Math.max(0, lensPct - 8)}%` }}
              >
                <div className="flex h-full flex-col justify-start gap-2 p-5">
                  <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-400/50 bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-emerald-300 shadow-lg">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    OCR Layer Active · Extracting ₹ entries &amp; passbook IDs...
                  </div>
                  {uploadScanned && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-sm rounded-xl border border-emerald-400/60 bg-white/95 p-3.5 shadow-xl"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Photo Digitized &amp; Logged to Vault
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600">
                        Extracted 1 ledger snapshot from <strong>{uploadedName}</strong>. Sent through zero-custody CoopConnect relay for Axis Bank reconciliation.
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative flex flex-col divide-y divide-blue-500/20">
              {/* Faint column header labels */}
              <div className="grid grid-cols-[54px_1fr_92px] sm:grid-cols-[62px_1fr_110px] items-center bg-amber-900/[0.03] px-2 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-stone-500">
                <span className="text-center">Line</span>
                <span className="pl-3">Particulars / Member Name / Passbook</span>
                <span className="pr-3 text-right">Amount (₹)</span>
              </div>

              {LEDGER_SOURCE_ROWS.map((row, index) => {
                const isDigitized = scannedRowIds.includes(row.id);
                const isResolved = resolvedRowIds.includes(row.id);
                const hasOpenAnomaly = Boolean(row.anomaly) && !isResolved;

                return (
                  <div
                    key={row.id}
                    className="ruled-row relative grid min-h-[62px] grid-cols-[54px_1fr_92px] sm:grid-cols-[62px_1fr_110px] items-center px-2 py-2 transition-colors"
                  >
                    {/* Folio margin column (left of double red margin) */}
                    <div className="flex flex-col items-center justify-center font-mono text-[10px] text-red-900/55">
                      <span>{row.date}</span>
                      <span className="text-[9px] opacity-70">{row.folioLine}</span>
                    </div>

                    {/* Handwritten Paper Layer vs Transformed Digital Chip Layer */}
                    <div className="relative col-span-2 pl-3 pr-2">
                      <AnimatePresence mode="wait">
                        {!isDigitized ? (
                          <motion.div
                            key="paper"
                            exit={{ opacity: 0, filter: "blur(3px)", y: -4 }}
                            transition={{ duration: 0.25 }}
                            className="relative flex items-center justify-between gap-3 py-1"
                            style={{ transform: `rotate(${row.rotation}deg)` }}
                          >
                            {/* Ink smudge stain on anomaly row */}
                            {row.anomalyType === "smudge" && (
                              <div className="ink-smudge pointer-events-none absolute right-[24%] top-1 h-7 w-16 rounded-full" />
                            )}

                            <div className="min-w-0">
                              <p
                                className="font-hand text-[16px] sm:text-[18px] font-normal leading-snug tracking-wide"
                                style={{ color: row.inkColor }}
                              >
                                {row.handwrittenText}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {row.stampText && (
                                <span
                                  className={`rubber-stamp hidden sm:inline-block rounded px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase ${
                                    index % 2 === 0
                                      ? "text-blue-900 -rotate-12"
                                      : "text-red-800 rotate-6"
                                  }`}
                                >
                                  {row.stampText}
                                </span>
                              )}
                              <span
                                className="font-hand text-[17px] sm:text-[19px] font-bold tabular-nums"
                                style={{ color: row.inkColor }}
                              >
                                {row.handwrittenAmount}
                              </span>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="digital"
                            initial={{ opacity: 0, scale: 0.96, y: 5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 30,
                            }}
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 shadow-sm ${
                              hasOpenAnomaly
                                ? "border-amber-400 bg-amber-50/95 shadow-amber-500/10"
                                : "border-emerald-500/40 bg-emerald-50/90 shadow-emerald-600/10"
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              {hasOpenAnomaly ? (
                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-sans text-[13px] font-bold text-slate-900">
                                    {row.memberName}
                                  </span>
                                  <span className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-slate-600">
                                    {row.passbookId}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide ${
                                      hasOpenAnomaly
                                        ? "bg-amber-200/80 text-amber-900"
                                        : "bg-emerald-200/70 text-emerald-900"
                                    }`}
                                  >
                                    {row.txType}
                                  </span>
                                  <span className="hidden sm:inline font-mono text-[9.5px] text-stone-500">
                                    {row.confidence}% OCR
                                  </span>
                                </div>
                                {hasOpenAnomaly && (
                                  <p className="mt-0.5 text-[10.5px] font-medium text-amber-800">
                                    {row.anomaly}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`font-mono text-sm font-bold tabular-nums ${
                                  row.direction === "debit"
                                    ? "text-rose-700"
                                    : hasOpenAnomaly
                                    ? "text-amber-800"
                                    : "text-emerald-800"
                                }`}
                              >
                                {row.direction === "debit" ? "−" : "+"}
                                {formatINR(row.amount)}
                              </span>
                              {hasOpenAnomaly && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onResolveAnomaly(row);
                                  }}
                                  className="rounded-lg bg-amber-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-xs transition hover:bg-amber-700"
                                >
                                  Approve &amp; Fix
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}

              {/* Bottom authentic handwritten ledger footer + seal */}
              <div className="flex items-center justify-between px-4 py-3 pl-[72px] text-[10px] font-mono text-stone-500">
                <span>Checked by: Sec. Venkatesh R.</span>
                <span className="rubber-stamp rounded-full px-2.5 py-1 text-[8.5px] font-bold text-blue-900 -rotate-3">
                  PACS SEAL · MANDYA
                </span>
              </div>
            </div>
          )}

          {/* DRAGGABLE X-RAY MAGIC LENS BAR */}
          <div
            className="absolute inset-x-0 z-30 -translate-y-1/2 cursor-ns-resize group"
            style={{ top: `${lensPct}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              setIsAutoSweeping(false);
              setIsDragging(true);
            }}
          >
            {/* Glowing Optical Glass Aperture Band */}
            <div
              className={`relative h-11 w-full border-y-2 backdrop-blur-[1px] transition-all ${
                isDragging || isAutoSweeping
                  ? "border-emerald-400 bg-gradient-to-b from-amber-300/20 via-emerald-300/18 to-amber-300/20 shadow-[0_0_28px_rgba(16,185,129,0.45)]"
                  : "border-amber-500 bg-gradient-to-b from-amber-400/15 via-emerald-300/10 to-amber-400/15 shadow-[0_0_18px_rgba(217,119,6,0.3)] group-hover:shadow-[0_0_26px_rgba(16,185,129,0.4)]"
              }`}
            >
              {/* Laser center scan beam */}
              <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10B981]" />

              {/* Subtle X-Ray micro-grid ticks */}
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(5,150,105,0.4) 1px, transparent 1px)",
                  backgroundSize: "32px 100%",
                }}
              />

              {/* Brass Grab Handle Pill */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full border border-amber-300 bg-slate-900 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-200 shadow-lg">
                <ScanLine className="h-3 w-3 text-emerald-400" />
                {isDragging
                  ? "Scanning..."
                  : isAutoSweeping
                  ? "Auto-X-Ray"
                  : "Drag Magic Lens ↕"}
              </div>

              {/* Left Optical Confidence Indicator */}
              <div className="absolute left-3 top-1/2 hidden -translate-y-1/2 sm:flex items-center gap-1.5 rounded-full bg-slate-900/90 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300 shadow">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                X-RAY {Math.round(lensPct)}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
