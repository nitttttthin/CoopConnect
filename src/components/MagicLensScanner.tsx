"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScanLine,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  FileImage,
  X,
  Zap,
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

  const [lensPct, setLensPct] = useState<number>(12.5);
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
      const startPct = 14;
      const endPct = 94;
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
      const clamped = Math.max(5, Math.min(95, ((clientY - rect.top) / rect.height) * 100));
      setLensPct(clamped);
      checkRowsUnderLens(clamped);
    },
    [checkRowsUnderLens]
  );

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

  const handleAutoSweep = () => {
    if (isAutoSweeping) return;
    setIsAutoSweeping(true);
    const start = lensPct >= 88 ? 6 : lensPct;
    if (lensPct >= 88) setLensPct(6);
    const startTime = performance.now();
    const duration = 2800;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const next = start + (95 - start) * eased;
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
    setLensPct(12.5);
    setUploadScanned(false);
    scannedRef.current = new Set();
    onResetLedger();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedUrl(URL.createObjectURL(file));
    setUploadedName(file.name);
    setUploadScanned(false);
    setLensPct(8);
  };

  const clearUpload = () => {
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(null);
    setUploadedName(null);
    setUploadScanned(false);
    setLensPct(8);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Minimal Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-serif text-xl font-semibold text-slate-900">
            Ledger Scanner
          </h2>
          <span className="font-mono text-xs text-stone-500">
            {scannedRowIds.length}/{LEDGER_SOURCE_ROWS.length} scanned
          </span>
          {uploadedName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-800">
              <FileImage className="h-3 w-3" />
              {uploadedName}
              <button onClick={clearUpload} className="hover:text-red-700">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoSweep}
            disabled={isAutoSweeping}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            {isAutoSweeping ? "Scanning..." : "Auto-Sweep"}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-stone-50"
          >
            <Upload className="h-3.5 w-3.5 text-stone-500" />
            Upload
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
            className="rounded-full border border-stone-300 bg-white p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-slate-800"
            title="Reset ledger"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Physical Stitched Ledger Book */}
      <div className="relative flex overflow-hidden rounded-2xl border border-[#6D4C41]/30 shadow-[0_18px_40px_-20px_rgba(62,39,35,0.32)]">
        {/* Leather Spine */}
        <div className="ledger-spine w-4 shrink-0 sm:w-5" />

        {/* Paper Canvas */}
        <div
          ref={containerRef}
          className="ledger-paper paper-grain relative flex-1 select-none touch-none min-h-[470px]"
          onClick={(e) => {
            if (!isAutoSweeping && (e.target as HTMLElement).closest("button") === null) {
              updateLensFromClientY(e.clientY);
            }
          }}
        >
          {/* Subtle Masthead */}
          <div className="flex items-center justify-between border-b border-red-800/25 px-5 py-3 pl-[76px]">
            <p className="font-serif text-sm font-semibold text-slate-900">
              Shree Basaveshwara PACS · Daybook
            </p>
            <span className="font-mono text-[10px] text-red-900/70">
              Folio 47 · 28 Dec
            </span>
          </div>

          {uploadedUrl ? (
            <div className="relative h-[430px] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedUrl}
                alt="Uploaded ledger"
                className="h-full w-full object-contain bg-[#FBF6E9]"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden border-b-2 border-emerald-500 bg-slate-950/30 backdrop-blur-[1px]"
                style={{ height: `${Math.max(0, lensPct - 8)}%` }}
              >
                {uploadScanned && (
                  <div className="m-4 inline-flex items-center gap-2 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-lg">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Photo digitized &amp; synced
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-blue-500/15">
              {LEDGER_SOURCE_ROWS.map((row) => {
                const isDigitized = scannedRowIds.includes(row.id);
                const isResolved = resolvedRowIds.includes(row.id);
                const hasOpenAnomaly = Boolean(row.anomaly) && !isResolved;

                return (
                  <div
                    key={row.id}
                    className="relative grid min-h-[60px] grid-cols-[56px_1fr] items-center px-2 py-1.5"
                  >
                    <span className="text-center font-mono text-[10px] text-red-900/45">
                      {row.date}
                    </span>

                    <div className="pl-3 pr-3">
                      <AnimatePresence mode="wait">
                        {!isDigitized ? (
                          <motion.div
                            key="paper"
                            exit={{ opacity: 0, filter: "blur(2px)" }}
                            transition={{ duration: 0.2 }}
                            className="relative flex items-center justify-between gap-3"
                            style={{ transform: `rotate(${row.rotation}deg)` }}
                          >
                            {row.anomalyType === "smudge" && (
                              <div className="ink-smudge pointer-events-none absolute right-[24%] top-0 h-6 w-14 rounded-full" />
                            )}
                            <p
                              className="font-hand text-[16px] sm:text-[17px] leading-snug truncate"
                              style={{ color: row.inkColor }}
                            >
                              {row.handwrittenText}
                            </p>
                            <span
                              className="font-hand text-[17px] font-bold tabular-nums shrink-0"
                              style={{ color: row.inkColor }}
                            >
                              {row.handwrittenAmount}
                            </span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="digital"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                              hasOpenAnomaly
                                ? "border-amber-400 bg-amber-50/95"
                                : "border-emerald-400/50 bg-emerald-50/90"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {hasOpenAnomaly ? (
                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-slate-900">
                                  {row.memberName}{" "}
                                  <span className="font-normal text-stone-500">
                                    · {row.txType}
                                  </span>
                                </p>
                                {hasOpenAnomaly && (
                                  <p className="truncate text-[10.5px] text-amber-800">
                                    {row.anomalyType === "smudge"
                                      ? "Smudged ID — matched to PACS-0084"
                                      : "ID mismatch — register shows PACS-0247"}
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
                                  className="rounded-lg bg-amber-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-amber-700"
                                >
                                  Approve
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
            </div>
          )}

          {/* Clean Draggable X-Ray Lens Bar */}
          <div
            className="absolute inset-x-0 z-30 -translate-y-1/2 cursor-ns-resize"
            style={{ top: `${lensPct}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              setIsAutoSweeping(false);
              setIsDragging(true);
            }}
          >
            <div
              className={`relative h-9 w-full border-y-2 transition-shadow ${
                isDragging || isAutoSweeping
                  ? "border-emerald-400 bg-emerald-300/15 shadow-[0_0_24px_rgba(16,185,129,0.45)]"
                  : "border-amber-500 bg-amber-300/12 shadow-[0_0_16px_rgba(217,119,6,0.28)]"
              }`}
            >
              <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 font-mono text-[10px] font-semibold text-amber-200 shadow-md">
                <ScanLine className="h-3 w-3 text-emerald-400" />
                {isDragging || isAutoSweeping ? "Scanning" : "Drag Lens ↕"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
