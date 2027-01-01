"use client";

import React, { useState, useRef, useEffect } from "react";

interface LedgerRow {
  id: string;
  date: string;
  member: string;
  account: string;
  particulars: string;
  debit: string;
  credit: string;
  balance: string;
  status: string;
}

interface SeniorProfile {
  accountNo: string;
  token: string;
  name: string;
  village: string;
  age: number;
  savingsBalance: number;
  lastUpdated: string;
  fdPrincipal: number;
  fdRate: string;
  fdMaturityDate: string;
  fdMaturityAmount: number;
  pensionMonthly: number;
  pensionNextDate: string;
  pensionScheme: string;
}

const SAMPLE_LEDGER_ROWS: LedgerRow[] = [
  {
    id: "r1",
    date: "04 Jan 27",
    member: "Basavaraj Patil",
    account: "1042",
    particulars: "DBT Old-Age Pension Cr.",
    debit: "—",
    credit: "1,500.00",
    balance: "18,450.00",
    status: "Verified",
  },
  {
    id: "r2",
    date: "04 Jan 27",
    member: "Sharada Devi",
    account: "1089",
    particulars: "Savings Cash Withdrawal",
    debit: "2,000.00",
    credit: "—",
    balance: "24,180.00",
    status: "Verified",
  },
  {
    id: "r3",
    date: "04 Jan 27",
    member: "Mahadevappa Gowda",
    account: "1124",
    particulars: "Rabi Seed Loan Repay",
    debit: "—",
    credit: "4,500.00",
    balance: "12,920.00",
    status: "Verified",
  },
  {
    id: "r4",
    date: "04 Jan 27",
    member: "Kaveri Mahila SHG",
    account: "2018",
    particulars: "Weekly Thrift Deposit",
    debit: "—",
    credit: "3,200.00",
    balance: "94,600.00",
    status: "Verified",
  },
  {
    id: "r5",
    date: "04 Jan 27",
    member: "Siddappa Naik",
    account: "1063",
    particulars: "FD #441 Int. Renewal",
    debit: "—",
    credit: "6,120.00",
    balance: "31,740.00",
    status: "Review",
  },
  {
    id: "r6",
    date: "04 Jan 27",
    member: "Gangawwa Kulkarni",
    account: "1190",
    particulars: "Widow Pension Cr.",
    debit: "—",
    credit: "2,000.00",
    balance: "15,310.00",
    status: "Verified",
  },
];

const SENIOR_PROFILES: SeniorProfile[] = [
  {
    accountNo: "1042",
    token: "SR-042",
    name: "Shri Basavaraj Patil",
    village: "Bailhongal Branch · Belagavi",
    age: 72,
    savingsBalance: 18450,
    lastUpdated: "04 Jan 2027",
    fdPrincipal: 50000,
    fdRate: "7.50% p.a.",
    fdMaturityDate: "18 Aug 2027",
    fdMaturityAmount: 53875,
    pensionMonthly: 1500,
    pensionNextDate: "05 Feb 2027",
    pensionScheme: "Sandhya Suraksha Yojana",
  },
  {
    accountNo: "1089",
    token: "SR-089",
    name: "Smt. Sharada Devi",
    village: "Bailhongal Branch · Belagavi",
    age: 68,
    savingsBalance: 24180,
    lastUpdated: "04 Jan 2027",
    fdPrincipal: 75000,
    fdRate: "7.75% p.a.",
    fdMaturityDate: "12 Nov 2027",
    fdMaturityAmount: 80920,
    pensionMonthly: 2000,
    pensionNextDate: "02 Feb 2027",
    pensionScheme: "State Widow Pension DBT",
  },
  {
    accountNo: "1124",
    token: "SR-124",
    name: "Shri Mahadevappa Gowda",
    village: "Kittur Sub-Desk · Belagavi",
    age: 76,
    savingsBalance: 12920,
    lastUpdated: "03 Jan 2027",
    fdPrincipal: 30000,
    fdRate: "7.25% p.a.",
    fdMaturityDate: "28 May 2027",
    fdMaturityAmount: 32175,
    pensionMonthly: 1500,
    pensionNextDate: "05 Feb 2027",
    pensionScheme: "Old-Age Pension DBT",
  },
];

const SIMULATOR_STAGES = [
  {
    id: 1,
    node: 1 as const,
    title: "Order Captured at Village Desk",
    detail: "Clerk submits instruction on CoopPay Plug terminal.",
  },
  {
    id: 2,
    node: 2 as const,
    title: "Zero-Custody Packet Sealed",
    detail: "CoopConnect signs & relays encrypted payload (no cash touched).",
  },
  {
    id: 3,
    node: 3 as const,
    title: "Axis Bank RBI Rail Check",
    detail: "Partner bank verifies account, balance, and NPCI limits.",
  },
  {
    id: 4,
    node: 3 as const,
    title: "UPI Settlement Executed",
    detail: "Axis Bank moves funds across RBI-licensed settlement rails.",
  },
  {
    id: 5,
    node: 1 as const,
    title: "Stamped Passbook Receipt Issued",
    detail: "Verified UTR returned to village counter in real time.",
  },
];

function formatINR(num: number): string {
  return "₹" + num.toLocaleString("en-IN");
}

function makeTimestamp(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function CoopConnectEditorialPage() {
  // Active brand folio tab
  const [activeTab, setActiveTab] = useState<number>(0);

  // Module 1: 5-Stage UPI Simulator
  const [simAmount, setSimAmount] = useState<string>("2500");
  const [simSender, setSimSender] = useState<string>("Basavaraj Patil (A/C 1042)");
  const [simUpi, setSimUpi] = useState<string>("ramesh.seeds@okaxis");
  const [simStage, setSimStage] = useState<number>(0); // 0 idle, 1..5
  const [simTimestamps, setSimTimestamps] = useState<Record<number, string>>({});
  const [simUtr, setSimUtr] = useState<string | null>(null);
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const simTimers = useRef<number[]>([]);

  // Module 2: Ledger Digitizer
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [uploadedPhotoName, setUploadedPhotoName] = useState<string | null>(null);
  const [useSampleLedger, setUseSampleLedger] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [ledgerRows, setLedgerRows] = useState<LedgerRow[]>(SAMPLE_LEDGER_ROWS);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Module 3: Senior Express Desk
  const [selectedAcct, setSelectedAcct] = useState<string>("1042");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showSlipModal, setShowSlipModal] = useState<boolean>(false);
  const [slipTimestamp, setSlipTimestamp] = useState<string>("");

  const activeSenior =
    SENIOR_PROFILES.find((p) => p.accountNo === selectedAcct) ?? SENIOR_PROFILES[0];

  const activeBridgeNode =
    simStage === 0 ? 0 : SIMULATOR_STAGES[simStage - 1]?.node ?? 0;

  useEffect(() => {
    return () => {
      simTimers.current.forEach((id) => window.clearTimeout(id));
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const resetSimulator = () => {
    simTimers.current.forEach((id) => window.clearTimeout(id));
    simTimers.current = [];
    setSimStage(0);
    setSimTimestamps({});
    setSimUtr(null);
    setSimRunning(false);
  };

  const runSimulator = (e: React.FormEvent) => {
    e.preventDefault();
    resetSimulator();
    setSimRunning(true);
    const utrCode = `AXIS${new Date().getFullYear()}0104${Math.floor(100000 + Math.random() * 899999)}`;

    SIMULATOR_STAGES.forEach((stage, idx) => {
      const t = window.setTimeout(() => {
        setSimStage(stage.id);
        setSimTimestamps((prev) => ({ ...prev, [stage.id]: makeTimestamp() }));
        if (stage.id === 5) {
          setSimUtr(utrCode);
          setSimRunning(false);
        }
      }, idx * 780 + 180);
      simTimers.current.push(t);
    });
  };

  const handlePhotoFile = (file: File | undefined) => {
    if (!file) return;
    if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    setUploadedPhotoUrl(URL.createObjectURL(file));
    setUploadedPhotoName(file.name);
    setUseSampleLedger(false);
    setScanProgress(0);
  };

  const handleConvertLedger = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    const start = performance.now();
    const duration = 2000;

    const frame = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setScanProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(frame);
      } else {
        setIsScanning(false);
        setLedgerRows(
          SAMPLE_LEDGER_ROWS.map((r) => ({ ...r, status: "Verified" }))
        );
        setSyncToast("6 ledger entries extracted & verified for export.");
        window.setTimeout(() => setSyncToast(null), 3600);
      }
    };
    requestAnimationFrame(frame);
  };

  const handleCellEdit = (id: string, field: keyof LedgerRow, value: string) => {
    setLedgerRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleExportCSV = () => {
    const header = [
      "Date",
      "Member Name",
      "Account No",
      "Particulars",
      "Debit",
      "Credit",
      "Balance",
      "Status",
    ];
    const lines = [
      header.join(","),
      ...ledgerRows.map((r) =>
        [
          r.date,
          r.member,
          r.account,
          r.particulars,
          r.debit,
          r.credit,
          r.balance,
          r.status,
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "coopconnect-bailhongal-folio-42.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSyncToast("Downloaded coopconnect-bailhongal-folio-42.csv");
    window.setTimeout(() => setSyncToast(null), 3200);
  };

  const handleSyncCore = () => {
    setSyncToast(
      `Synced ${ledgerRows.length} rows to CoopConnect Core ledger · Folio #42 sealed.`
    );
    window.setTimeout(() => setSyncToast(null), 3600);
  };

  const handleAccountSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = SENIOR_PROFILES.find(
      (p) =>
        p.accountNo.includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.token.toLowerCase().includes(q)
    );
    if (match) {
      setSelectedAcct(match.accountNo);
      setSearchQuery("");
    }
  };

  const speakSeniorDetails = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const message = `Namaskara ${activeSenior.name}. Account number ${activeSenior.accountNo}. Your Savings Bank balance is ${activeSenior.savingsBalance.toLocaleString("en-IN")} rupees. Your Fixed Deposit of ${activeSenior.fdPrincipal.toLocaleString("en-IN")} rupees matures on ${activeSenior.fdMaturityDate} with a maturity amount of ${activeSenior.fdMaturityAmount.toLocaleString("en-IN")} rupees. Your monthly pension of ${activeSenior.pensionMonthly.toLocaleString("en-IN")} rupees under ${activeSenior.pensionScheme} will credit next on ${activeSenior.pensionNextDate}. Thank you for banking with CoopConnect.`;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(message);
    utter.lang = "en-IN";
    utter.rate = 0.92;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const openTokenSlip = () => {
    setSlipTimestamp(
      new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
    setShowSlipModal(true);
  };

  const brandTabs = [
    {
      index: "01",
      name: "CoopConnect",
      role: "Core Platform",
      desc: "Modern banking infrastructure built specifically for India's rural cooperative banks and primary credit societies.",
    },
    {
      index: "02",
      name: "CoopPay Plug",
      role: "Payment Bridge",
      desc: "Zero-custody API & counter software connecting village bank desks directly to Axis Bank's RBI-licensed UPI & IMPS rails.",
    },
    {
      index: "03",
      name: "Senior Express Desk",
      role: "Elder Counter",
      desc: "High-contrast passbook screen, en-IN voice readout, and instant printed priority tokens designed for senior citizens.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F1E6] text-[#141A16]">
      {/* 1. TOP EDITORIAL MASTHEAD & STICKY SECTION INDEX */}
      <header className="sticky top-0 z-40 border-b border-[#141A16] bg-[#FDFBF7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
          <a href="#overview" className="flex flex-col leading-tight shrink-0">
            <span className="font-display text-2xl font-bold tracking-tight text-[#141A16]">
              CoopConnect<span className="text-[#C24923]">.</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#16382C]">
              Rural Cooperative Banking Infrastructure
            </span>
          </a>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {[
              { label: "Overview", href: "#overview" },
              { label: "CoopPay Plug", href: "#the-bridge" },
              { label: "Ledger Digitizer", href: "#ledger-digitizer" },
              { label: "Senior Desk", href: "#senior-desk" },
              { label: "Pricing & Reach", href: "#market-revenue" },
            ].map((item, idx) => (
              <React.Fragment key={item.href}>
                {idx > 0 && (
                  <span className="text-[#D5CBB8] select-none px-1.5">|</span>
                )}
                <a
                  href={item.href}
                  className="whitespace-nowrap px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#1C2420] transition hover:text-[#C24923]"
                >
                  {item.label}
                </a>
              </React.Fragment>
            ))}
          </nav>

          <a
            href="#senior-desk"
            className="ink-btn shrink-0 bg-[#C24923] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FDFBF7]"
          >
            Open Senior Desk
          </a>
        </div>
      </header>

      <main>
        {/* 2. HERO & BRAND ECOSYSTEM FOLIO */}
        <section id="overview" className="border-b border-[#141A16]">
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-5 py-12 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            {/* Left Editorial Headline */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="rubber-stamp text-[#16382C] -rotate-2">
                    Built for Indian Cooperatives
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5C5343]">
                    Zero-Custody Banking Infrastructure
                  </span>
                </div>

                <h1 className="font-display text-[clamp(2.8rem,6.2vw,5.4rem)] font-bold leading-[0.96] tracking-[-0.03em] text-[#141A16]">
                  Easy Banking
                  <br />
                  for Every{" "}
                  <em className="font-semibold italic text-[#16382C]">Village.</em>
                </h1>

                <div className="brass-double-rule my-7 max-w-xl" />

                <p className="max-w-xl text-lg leading-relaxed text-[#1C2420]">
                  Fast, legal digital payments bridged into small cooperative banks — paired with a calm, voice-guided express counter built for senior citizens who deserve dignity over queues.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#the-bridge"
                  className="ink-btn bg-[#16382C] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#FDFBF7]"
                >
                  Simulate CoopPay Plug →
                </a>
                <a
                  href="#ledger-digitizer"
                  className="ink-btn bg-[#FDFBF7] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#141A16]"
                >
                  Convert Paper Ledger
                </a>
              </div>
            </div>

            {/* Right Official Passbook Folio */}
            <div className="lg:col-span-5">
              <div className="ink-card flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#141A16] bg-[#16382C] px-5 py-3 text-[#FDFBF7]">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E6CFA0]">
                      Product Suite
                    </p>
                    <p className="font-display text-lg font-semibold">
                      One Platform, Three Tools
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#E6CFA0]">
                    EST. 2027
                  </span>
                </div>

                {/* Stacked Index Tabs */}
                <div className="divide-y divide-[#D5CBB8]">
                  {brandTabs.map((tab, idx) => {
                    const isOpen = activeTab === idx;
                    return (
                      <button
                        key={tab.index}
                        type="button"
                        onClick={() => setActiveTab(idx)}
                        className={`w-full px-5 py-4 text-left transition-colors ${
                          isOpen
                            ? "bg-[#F5F1E6] border-l-4 border-l-[#C24923]"
                            : "bg-[#FDFBF7] hover:bg-[#FAF6EC]"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-3">
                            <span className="font-mono text-xs font-bold text-[#C24923]">
                              {tab.index}
                            </span>
                            <span className="font-display text-xl font-bold text-[#141A16]">
                              {tab.name}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5343]">
                            {tab.role}
                          </span>
                        </div>
                        {isOpen && (
                          <p className="mt-2.5 pl-7 text-sm leading-relaxed text-[#1C2420]">
                            {tab.desc}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[#141A16] bg-[#FAF6EC] px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5343]">
                    Architecture: Zero Custody
                  </span>
                  <span className="rubber-stamp text-[#C24923] rotate-1">
                    Verified Stack
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pain Stat Ticker Strip (Full-Bleed Terracotta Band) */}
          <div className="border-t border-[#141A16] bg-[#C24923] text-[#FDFBF7]">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center lg:px-8">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-4xl font-bold tracking-tight sm:text-5xl tabular-nums">
                  2+ Hours
                </span>
                <span className="font-sans text-sm font-medium sm:text-base">
                  Time a senior citizen often loses just to check pension money or update a passbook.
                </span>
              </div>
              <span className="shrink-0 border border-[#FDFBF7]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em]">
                Field Reality · Rural PACS
              </span>
            </div>
          </div>
        </section>

        {/* 3. THE PROBLEM IN SMALL VILLAGE BANKS (4-Panel Newspaper/Ledger Grid) */}
        <section className="border-b border-[#141A16] bg-[#FDFBF7]">
          <div className="mx-auto max-w-[1320px] px-5 py-14 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D5CBB8] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C24923]">
                  The Challenge
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  The Problem in Small Village Banks
                </h2>
              </div>
              <span className="font-mono text-xs text-[#5C5343]">
                Four structural bottlenecks observed on-site
              </span>
            </div>

            <div className="grid grid-cols-1 border-y border-[#141A16] sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D5CBB8]">
              {[
                {
                  roman: "I.",
                  title: "Paper Books",
                  body: "Staff write every entry by hand in thick registers. One ink smudge delays reconciliation for days.",
                  tag: "MANUAL ENTRY",
                },
                {
                  roman: "II.",
                  title: "Slow Work",
                  body: "Checking one balance takes too long when clerks must flip through multiple chronological folios.",
                  tag: "BOTTLENECK",
                },
                {
                  roman: "III.",
                  title: "No UPI Link",
                  body: "Tiny cooperative societies cannot afford or license direct online payment infrastructure on their own.",
                  tag: "NO RAILS",
                },
                {
                  roman: "IV.",
                  title: "Tired Elders",
                  body: "Grandparents wait in long lines standing in the heat just to confirm whether pension money arrived.",
                  tag: "HUMAN COST",
                },
              ].map((panel) => (
                <div
                  key={panel.roman}
                  className="flex flex-col justify-between p-6 lg:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl font-bold italic text-[#C24923]">
                        {panel.roman}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.14em] text-[#5C5343]">
                        {panel.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-bold text-[#141A16]">
                      {panel.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#1C2420]">
                      {panel.body}
                    </p>
                  </div>
                  <div className="mt-6 h-[1px] w-12 bg-[#B88A38]" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE MODULE 1: COOPPAY PLUG — 3-STEP BRIDGE & SIMULATOR */}
        <section id="the-bridge" className="border-b border-[#141A16] bg-[#F5F1E6]">
          <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#16382C]">
                  CoopPay Plug
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  The 3-Step Bridge &amp; Waiter-and-Kitchen Rule
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rubber-stamp text-[#16382C] -rotate-2">
                  RBI-Licensed Rail
                </span>
                <span className="rubber-stamp text-[#C24923] rotate-1">
                  Zero Funds Held
                </span>
              </div>
            </div>

            {/* Golden Compliance Rule Banner */}
            <div className="ink-card mt-7 flex flex-col items-start justify-between gap-4 bg-[#FDFBF7] px-6 py-5 sm:flex-row sm:items-center">
              <p className="font-display text-lg font-semibold leading-snug text-[#141A16] sm:text-xl">
                &ldquo;We Never Touch the Money.{" "}
                <span className="text-[#16382C]">
                  Big banks like Axis Bank hold the RBI license and move cash.
                </span>{" "}
                We only provide the smart screen.&rdquo;
              </p>
              <span className="rubber-stamp shrink-0 text-[#C24923] -rotate-3">
                No Custody
              </span>
            </div>

            {/* 3-Step Bridge Visual */}
            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {[
                {
                  num: 1,
                  code: "STEP 01",
                  title: "Village Bank",
                  sub: "PACS / Rural Cooperative Desk",
                  desc: "Staff enters member payment or scans a passbook on the simple CoopPay screen.",
                },
                {
                  num: 2,
                  code: "STEP 02",
                  title: "CoopConnect",
                  sub: "CoopPay Plug · Smart Waiter",
                  desc: "Signs and relays the encrypted instruction in milliseconds. Zero funds ever pause here.",
                },
                {
                  num: 3,
                  code: "STEP 03",
                  title: "Axis Bank",
                  sub: "RBI-Licensed Kitchen & UPI Rail",
                  desc: "Executes real compliance checks, moves cash on NPCI/UPI rails, and returns the UTR.",
                },
              ].map((node) => {
                const isActive = activeBridgeNode === node.num;
                const isDone = simStage === 5;
                return (
                  <div
                    key={node.num}
                    className={`relative border border-[#141A16] p-6 transition-all ${
                      isActive
                        ? "bg-[#16382C] text-[#FDFBF7] translate-x-[-2px] translate-y-[-2px] shadow-[6px_6px_0px_#C24923]"
                        : isDone
                        ? "bg-[#FDFBF7] shadow-[4px_4px_0px_#16382C]"
                        : "bg-[#FDFBF7] shadow-[4px_4px_0px_#141A16]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-bold tracking-[0.14em] ${
                          isActive ? "text-[#E6CFA0]" : "text-[#C24923]"
                        }`}
                      >
                        {node.code}
                      </span>
                      {isActive && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest bg-[#C24923] text-[#FDFBF7] px-2 py-0.5">
                          Active Now
                        </span>
                      )}
                      {isDone && !isActive && (
                        <span className="font-mono text-[10px] font-bold uppercase text-[#16382C]">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold">
                      {node.num}. {node.title}
                    </h3>
                    <p
                      className={`font-mono text-[11px] uppercase tracking-[0.08em] ${
                        isActive ? "text-[#E6CFA0]" : "text-[#5C5343]"
                      }`}
                    >
                      {node.sub}
                    </p>
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        isActive ? "text-[#F5F1E6]" : "text-[#1C2420]"
                      }`}
                    >
                      {node.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Waiter-and-Kitchen Rule Strip */}
            <div className="mt-6 grid grid-cols-1 border border-[#141A16] bg-[#FDFBF7] md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D5CBB8]">
              <div className="p-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#16382C]">
                  The Kitchen (Axis Bank)
                </p>
                <p className="mt-1.5 text-sm text-[#1C2420]">
                  Cooks the real payment using RBI rules, NPCI clearing, and bank-grade settlement.
                </p>
              </div>
              <div className="p-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C24923]">
                  The Waiter (CoopConnect)
                </p>
                <p className="mt-1.5 text-sm text-[#1C2420]">
                  Carries the order fast from desk to kitchen with zero custody and instant status updates.
                </p>
              </div>
              <div className="p-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#141A16]">
                  Zero Risk Promise
                </p>
                <p className="mt-1.5 text-sm text-[#1C2420]">
                  Village bank stays safe, legal, and fast — keeping its local trust and member relationships.
                </p>
              </div>
            </div>

            {/* Live 5-Stage UPI Simulator */}
            <div className="ink-card mt-8 grid grid-cols-1 lg:grid-cols-12">
              <form
                onSubmit={runSimulator}
                className="flex flex-col gap-4 border-b border-[#141A16] bg-[#FDFBF7] p-6 lg:col-span-5 lg:border-b-0 lg:border-r"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">
                    Live UPI Flow Simulator
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5343]">
                    Preview
                  </span>
                </div>

                <label className="block">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5343]">
                    Amount (₹)
                  </span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={simAmount}
                    onChange={(e) => setSimAmount(e.target.value)}
                    className="mt-1 w-full border border-[#141A16] bg-[#F5F1E6] px-3 py-2.5 font-mono text-lg font-bold tabular-nums text-[#141A16] focus:outline-2 focus:outline-[#16382C]"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5343]">
                    Sender Name
                  </span>
                  <input
                    type="text"
                    required
                    value={simSender}
                    onChange={(e) => setSimSender(e.target.value)}
                    className="mt-1 w-full border border-[#141A16] bg-[#F5F1E6] px-3 py-2 text-sm font-medium text-[#141A16] focus:outline-2 focus:outline-[#16382C]"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5343]">
                    Recipient UPI ID
                  </span>
                  <input
                    type="text"
                    required
                    value={simUpi}
                    onChange={(e) => setSimUpi(e.target.value)}
                    className="mt-1 w-full border border-[#141A16] bg-[#F5F1E6] px-3 py-2 font-mono text-sm text-[#141A16] focus:outline-2 focus:outline-[#16382C]"
                  />
                </label>

                <div className="mt-2 flex gap-3">
                  <button
                    type="submit"
                    disabled={simRunning}
                    className="ink-btn flex-1 bg-[#C24923] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#FDFBF7] disabled:opacity-60"
                  >
                    {simRunning ? "Processing..." : "Simulate UPI Payment"}
                  </button>
                  <button
                    type="button"
                    onClick={resetSimulator}
                    className="ink-btn bg-[#FDFBF7] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#141A16]"
                  >
                    Reset
                  </button>
                </div>
              </form>

              <div className="flex flex-col justify-between bg-[#FAF6EC] p-6 lg:col-span-7">
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#D5CBB8] pb-2.5">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#16382C]">
                      Dispatch &amp; Settlement Audit Trail
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#141A16]">
                      {formatINR(Number(simAmount) || 0)}
                    </span>
                  </div>

                  <div className="divide-y divide-[#D5CBB8]">
                    {SIMULATOR_STAGES.map((stage) => {
                      const done = simStage >= stage.id;
                      const current = simStage === stage.id && simRunning;
                      return (
                        <div
                          key={stage.id}
                          className={`flex items-start justify-between gap-4 py-3 transition-opacity ${
                            done ? "opacity-100" : "opacity-45"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-bold ${
                                done
                                  ? "border-[#16382C] bg-[#16382C] text-[#FDFBF7]"
                                  : "border-[#141A16] bg-[#FDFBF7] text-[#141A16]"
                              }`}
                            >
                              {done ? "✓" : stage.id}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#141A16]">
                                {stage.title}
                                {current && (
                                  <span className="ml-2 font-mono text-[10px] uppercase text-[#C24923]">
                                    [In Transit]
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-[#5C5343]">
                                {stage.detail}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#16382C]">
                            {simTimestamps[stage.id] ?? "--:--:--"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {simUtr && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#16382C] bg-[#16382C] px-4 py-3 text-[#FDFBF7]">
                    <span className="font-mono text-xs font-semibold">
                      Settled · {simSender} → {simUpi}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#E6CFA0] tabular-nums">
                      UTR: {simUtr}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE MODULE 2: PHYSICAL LEDGER TO DIGITAL COPY CONVERTER */}
        <section id="ledger-digitizer" className="border-b border-[#141A16] bg-[#FDFBF7]">
          <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D5CBB8] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C24923]">
                  Ledger Digitizer
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Physical Ledger to Digital Copy Converter
                </h2>
              </div>
              <span className="rubber-stamp text-[#16382C] rotate-1">
                Editable Copy
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left Column: Upload & Bahi-Khata Sample */}
              <div className="flex flex-col gap-4 lg:col-span-5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUseSampleLedger(true);
                      setScanProgress(0);
                    }}
                    className={`ink-btn px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] ${
                      useSampleLedger
                        ? "bg-[#16382C] text-[#FDFBF7]"
                        : "bg-[#FDFBF7] text-[#141A16]"
                    }`}
                  >
                    Use Sample Ledger Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="ink-btn bg-[#FDFBF7] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#141A16]"
                  >
                    Upload Photo
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhotoFile(e.target.files?.[0])}
                  />
                </div>

                {/* Dropzone / Sample Bahi-Khata Frame */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePhotoFile(e.dataTransfer.files?.[0]);
                  }}
                  className="ink-card relative overflow-hidden"
                >
                  {useSampleLedger || !uploadedPhotoUrl ? (
                    <div className="bahi-khata relative min-h-[340px] p-4 pl-16">
                      <div className="flex items-baseline justify-between border-b-2 border-[#C24923]/60 pb-2">
                        <div>
                          <p className="font-display text-sm font-bold text-[#141A16]">
                            Bailhongal Branch · Bahi-Khata Daybook
                          </p>
                          <p className="font-mono text-[10px] text-[#5C5343]">
                            Folio #42 · 04 January 2027
                          </p>
                        </div>
                        <span className="rubber-stamp text-[#C24923] -rotate-6 text-[9px]">
                          Original
                        </span>
                      </div>

                      <div className="mt-2 space-y-[10px] font-hand text-[15px] text-[#1C2420]">
                        {SAMPLE_LEDGER_ROWS.map((r) => (
                          <div
                            key={r.id}
                            className="flex items-baseline justify-between gap-2 leading-[26px]"
                          >
                            <span className="truncate">
                              {r.account} — {r.member} ({r.particulars})
                            </span>
                            <span className="shrink-0 font-bold tabular-nums text-[#16382C]">
                              ₹{r.credit !== "—" ? r.credit : r.debit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex min-h-[340px] flex-col items-center justify-center bg-[#FAF6EC] p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={uploadedPhotoUrl}
                        alt="Uploaded cooperative ledger"
                        className="max-h-[300px] w-full object-contain border border-[#D5CBB8]"
                      />
                      <p className="mt-2 font-mono text-[11px] text-[#5C5343]">
                        {uploadedPhotoName}
                      </p>
                    </div>
                  )}

                  {/* Scanning Laser Overlay */}
                  {isScanning && (
                    <>
                      <div className="pointer-events-none absolute inset-0 bg-[#16382C]/10" />
                      <div className="animate-ledger-scan pointer-events-none absolute inset-x-0 h-[3px] bg-[#C24923] shadow-[0_0_12px_rgba(194,73,35,0.8)]" />
                    </>
                  )}
                </div>

                {/* Convert Button + Progress Bar */}
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleConvertLedger}
                    disabled={isScanning}
                    className="ink-btn w-full bg-[#C24923] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#FDFBF7] disabled:opacity-60"
                  >
                    {isScanning
                      ? `Scanning Ledger... ${scanProgress}%`
                      : "Convert to Digital Copy"}
                  </button>
                  {scanProgress > 0 && (
                    <div className="h-2.5 w-full border border-[#141A16] bg-[#F5F1E6]">
                      <div
                        className="h-full bg-[#16382C] transition-all duration-100"
                        style={{ width: `${scanProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Editable Digital Ledger Table */}
              <div className="flex flex-col lg:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C5343]">
                    Click any cell below to edit directly
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="ink-btn bg-[#FDFBF7] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#141A16]"
                    >
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleSyncCore}
                      className="ink-btn bg-[#16382C] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#FDFBF7]"
                    >
                      Sync to CoopConnect Core
                    </button>
                  </div>
                </div>

                <div className="ink-card overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#141A16] bg-[#16382C] font-mono text-[10px] uppercase tracking-[0.1em] text-[#E6CFA0]">
                        <th className="px-3 py-2.5">Date</th>
                        <th className="px-3 py-2.5">Member Name</th>
                        <th className="px-3 py-2.5">A/C No</th>
                        <th className="px-3 py-2.5">Particulars</th>
                        <th className="px-3 py-2.5 text-right">Debit</th>
                        <th className="px-3 py-2.5 text-right">Credit</th>
                        <th className="px-3 py-2.5 text-right">Balance</th>
                        <th className="px-3 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D5CBB8] font-mono text-[11.5px] tabular-nums">
                      {ledgerRows.map((row) => (
                        <tr key={row.id} className="hover:bg-[#F5F1E6]/70">
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "date", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.date}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "member", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 font-sans text-xs font-semibold outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.member}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "account", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.account}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(
                                row.id,
                                "particulars",
                                e.currentTarget.textContent ?? ""
                              )
                            }
                            className="px-3 py-2.5 font-sans text-xs outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.particulars}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "debit", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 text-right text-[#C24923] outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.debit}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "credit", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 text-right text-[#16382C] font-semibold outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.credit}
                          </td>
                          <td
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleCellEdit(row.id, "balance", e.currentTarget.textContent ?? "")
                            }
                            className="px-3 py-2.5 text-right font-bold outline-none focus:bg-[#FAF2D8]"
                          >
                            {row.balance}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`inline-block border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider ${
                                row.status === "Verified"
                                  ? "border-[#16382C] bg-[#16382C]/10 text-[#16382C]"
                                  : "border-[#C24923] bg-[#C24923]/10 text-[#C24923]"
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {syncToast && (
                  <div className="mt-3 border border-[#16382C] bg-[#16382C] px-4 py-2.5 font-mono text-xs font-semibold text-[#E6CFA0]">
                    ✓ {syncToast}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE MODULE 3: THE SENIOR EXPRESS DESK */}
        <section id="senior-desk" className="border-b border-[#141A16] bg-[#EFE6D2]">
          <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C24923]">
                  Elder-First Banking
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                  The Senior Express Desk
                </h2>
              </div>
              <span className="rubber-stamp text-[#16382C] -rotate-2">
                High-Contrast Passbook
              </span>
            </div>

            {/* 4 Pillars */}
            <div className="mt-7 grid grid-cols-2 border border-[#141A16] bg-[#FDFBF7] lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#D5CBB8]">
              {[
                { num: "01", label: "One Fast Desk" },
                { num: "02", label: "Big Clear Screen" },
                { num: "03", label: "Voice Messages" },
                { num: "04", label: "No Long Lines" },
              ].map((p) => (
                <div key={p.num} className="flex items-center gap-3 px-5 py-4">
                  <span className="font-mono text-xs font-bold text-[#C24923]">
                    {p.num}
                  </span>
                  <span className="font-display text-lg font-bold text-[#141A16]">
                    {p.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Search Bar + 3-Profile Switcher */}
            <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {SENIOR_PROFILES.map((p) => {
                  const selected = p.accountNo === selectedAcct;
                  return (
                    <button
                      key={p.accountNo}
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined" && "speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                        }
                        setIsSpeaking(false);
                        setSelectedAcct(p.accountNo);
                      }}
                      className={`ink-btn px-4 py-2.5 text-left ${
                        selected
                          ? "bg-[#16382C] text-[#FDFBF7]"
                          : "bg-[#FDFBF7] text-[#141A16]"
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] font-bold ${
                          selected ? "text-[#E6CFA0]" : "text-[#C24923]"
                        }`}
                      >
                        A/C {p.accountNo} · {p.token}
                      </span>
                      <span className="font-display text-sm font-bold">
                        {p.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleAccountSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search A/C (1042, 1089, 1124)"
                  className="w-60 border border-[#141A16] bg-[#FDFBF7] px-3.5 py-2.5 font-mono text-sm text-[#141A16] focus:outline-2 focus:outline-[#16382C]"
                />
                <button
                  type="submit"
                  className="ink-btn bg-[#141A16] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FDFBF7]"
                >
                  Find
                </button>
              </form>
            </div>

            {/* Oversized Senior Passbook Sheet */}
            <div className="ink-card mt-6 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141A16] bg-[#16382C] px-6 py-5 text-[#FDFBF7]">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#E6CFA0]">
                    {activeSenior.village} · Age {activeSenior.age}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
                    {activeSenior.name}
                  </h3>
                </div>
                <div className="text-right font-mono">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#E6CFA0]">
                    Account / Token
                  </p>
                  <p className="text-2xl font-bold tabular-nums">
                    {activeSenior.accountNo} · {activeSenior.token}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[#141A16] lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
                <div className="bg-[#FDFBF7] p-7">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#16382C]">
                    Savings Bank Balance
                  </p>
                  <p className="mt-3 font-mono text-5xl font-bold tracking-tight text-[#141A16] tabular-nums">
                    {formatINR(activeSenior.savingsBalance)}
                  </p>
                  <p className="mt-4 font-mono text-xs text-[#5C5343]">
                    Passbook updated: {activeSenior.lastUpdated}
                  </p>
                </div>

                <div className="bg-[#FDFBF7] p-7">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#C24923]">
                    Fixed Deposit (FD) Maturity
                  </p>
                  <p className="mt-3 font-mono text-5xl font-bold tracking-tight text-[#141A16] tabular-nums">
                    {formatINR(activeSenior.fdMaturityAmount)}
                  </p>
                  <p className="mt-4 font-mono text-xs text-[#5C5343]">
                    Principal {formatINR(activeSenior.fdPrincipal)} · {activeSenior.fdRate} · Due{" "}
                    {activeSenior.fdMaturityDate}
                  </p>
                </div>

                <div className="bg-[#FDFBF7] p-7">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#B88A38]">
                    Monthly Pension Details
                  </p>
                  <p className="mt-3 font-mono text-5xl font-bold tracking-tight text-[#141A16] tabular-nums">
                    {formatINR(activeSenior.pensionMonthly)}
                  </p>
                  <p className="mt-4 font-mono text-xs text-[#5C5343]">
                    Next credit: {activeSenior.pensionNextDate} · {activeSenior.pensionScheme}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-[#141A16] bg-[#FAF6EC] p-6">
                <button
                  type="button"
                  onClick={speakSeniorDetails}
                  className={`ink-btn flex-1 px-6 py-4 font-mono text-sm font-bold uppercase tracking-[0.08em] ${
                    isSpeaking
                      ? "bg-[#C24923] text-[#FDFBF7]"
                      : "bg-[#141A16] text-[#FDFBF7]"
                  }`}
                >
                  {isSpeaking
                    ? "■ Stop Voice Readout"
                    : "Listen to My Details (Voice Readout)"}
                </button>
                <button
                  type="button"
                  onClick={openTokenSlip}
                  className="ink-btn flex-1 bg-[#16382C] px-6 py-4 font-mono text-sm font-bold uppercase tracking-[0.08em] text-[#FDFBF7]"
                >
                  Print Token Slip ({activeSenior.token})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. MARKET SIZE (TAM), COOPERATIVE ECONOMY SHARE & WHY EVERYONE WINS */}
        <section id="market-revenue" className="border-b border-[#141A16] bg-[#FDFBF7]">
          <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D5CBB8] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#16382C]">
                  Reach &amp; Pricing
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Serving India&apos;s Cooperative Network
                </h2>
              </div>
              <span className="font-mono text-xs text-[#5C5343]">
                Indian Cooperative Banking Footprint
              </span>
            </div>

            {/* 3 Bold Editorial TAM Figures */}
            <div className="mt-8 grid grid-cols-1 border border-[#141A16] md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#141A16]">
              {[
                {
                  stat: "1,450+",
                  label: "Urban Cooperative Banks (UCBs)",
                  note: "Regional community lenders seeking modern UPI & senior-friendly counter software.",
                },
                {
                  stat: "98,000+",
                  label: "Rural PACS Societies",
                  note: "Primary Agricultural Credit Societies acting as the financial heartbeat of Indian villages.",
                },
                {
                  stat: "35 Cr+",
                  label: "Cooperative Members",
                  note: "Farmers, pensioners, and women's SHGs transacting largely through paper passbooks today.",
                },
              ].map((m) => (
                <div key={m.stat} className="bg-[#F5F1E6] p-8">
                  <p className="font-display text-5xl font-bold tracking-tight text-[#16382C] sm:text-6xl tabular-nums">
                    {m.stat}
                  </p>
                  <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#C24923]">
                    {m.label}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#1C2420]">
                    {m.note}
                  </p>
                </div>
              ))}
            </div>

            {/* Cooperative Economy Share Bar */}
            <div className="ink-card mt-8 p-6 lg:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold">
                  Cooperative Share Across India&apos;s Rural Economy
                </h3>
                <span className="font-mono text-xs text-[#16382C] font-bold">
                  ~₹12 Lakh Cr+ Deposit Base
                </span>
              </div>
              <div className="mt-5 space-y-4">
                {[
                  { label: "Short-Term Agricultural Credit", pct: 46, color: "#16382C" },
                  { label: "Rural Fertilizer & Seed Distribution", pct: 35, color: "#C24923" },
                  { label: "Direct Dairy & Thrift Procurement", pct: 22, color: "#B88A38" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="mb-1 flex justify-between font-mono text-xs">
                      <span className="font-semibold text-[#141A16]">{bar.label}</span>
                      <span className="font-bold tabular-nums">{bar.pct}%</span>
                    </div>
                    <div className="h-4 w-full border border-[#141A16] bg-[#F5F1E6]">
                      <div
                        className="h-full"
                        style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue Model + Why Everyone Wins */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="ink-card lg:col-span-5">
                <div className="border-b border-[#141A16] bg-[#141A16] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E6CFA0]">
                  Transparent Branch Pricing
                </div>
                <div className="divide-y divide-[#D5CBB8]">
                  {[
                    { title: "Branch Setup Fee", price: "₹15,000", unit: "One-time onboarding & training" },
                    { title: "Desk Subscription", price: "₹2,499", unit: "Per branch / month SaaS" },
                    { title: "CoopPay Bridge Fee", price: "₹0.50–₹2", unit: "Per settled UPI transaction" },
                  ].map((tier) => (
                    <div key={tier.title} className="flex items-center justify-between px-5 py-4">
                      <div>
                        <p className="font-display text-lg font-bold">{tier.title}</p>
                        <p className="text-xs text-[#5C5343]">{tier.unit}</p>
                      </div>
                      <span className="font-mono text-xl font-bold tabular-nums text-[#C24923]">
                        {tier.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ink-card lg:col-span-7">
                <div className="border-b border-[#141A16] bg-[#16382C] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FDFBF7]">
                  Why Everyone Wins
                </div>
                <div className="grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-x divide-[#D5CBB8]">
                  {[
                    { who: "Village Banks", win: "Instant digital books & UPI without heavy licensing cost." },
                    { who: "Axis Bank", win: "Acquires millions of rural transactions legally via zero-custody rails." },
                    { who: "Senior Citizens", win: "Pension clarity, voice readouts, and priority tokens in seconds." },
                    { who: "CoopConnect", win: "Recurring branch SaaS + compounding payment bridge volume." },
                  ].map((item) => (
                    <div key={item.who} className="p-5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C24923]">
                        {item.who}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#1C2420]">
                        {item.win}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#141A16] bg-[#141A16] text-[#F5F1E6]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-8 lg:px-8">
          <div>
            <p className="font-display text-xl font-bold">
              CoopConnect<span className="text-[#C24923]">.</span>
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E6CFA0]">
              CoopPay Plug · Senior Express Desk · Rural Banking Infrastructure
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#D5CBB8]">
            <a href="#the-bridge" className="hover:text-[#E6CFA0]">CoopPay Plug</a>
            <a href="#ledger-digitizer" className="hover:text-[#E6CFA0]">Ledger Digitizer</a>
            <a href="#senior-desk" className="hover:text-[#E6CFA0]">Senior Desk</a>
            <a href="#market-revenue" className="hover:text-[#E6CFA0]">Pricing</a>
          </div>
        </div>
        <div className="border-t border-[#F5F1E6]/10 px-5 py-3 text-center font-mono text-[10px] text-[#D5CBB8]/75">
          © 2027 CoopConnect · Interactive preview runs on sample cooperative data — no real funds are moved.
        </div>
      </footer>

      {/* Printable Perforated Thermal Token Slip Modal */}
      {showSlipModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141A16]/70 p-4"
          onClick={() => setShowSlipModal(false)}
        >
          <div
            className="print-only-slip relative w-full max-w-[340px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="perforated-top" />
            <div className="bg-[#FDFBF7] px-6 py-5 font-mono text-[#141A16]">
              <div className="border-b border-dashed border-[#141A16] pb-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#16382C]">
                  CoopConnect · Senior Express Desk
                </p>
                <p className="mt-1 font-display text-lg font-bold">
                  Bailhongal Cooperative Society
                </p>
                <p className="text-[10px] text-[#5C5343]">{slipTimestamp}</p>
              </div>

              <div className="my-4 border-2 border-[#141A16] py-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C5343]">
                  Priority Queue Token
                </p>
                <p className="font-display text-5xl font-bold tracking-tight text-[#C24923]">
                  {activeSenior.token}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase text-[#16382C]">
                  Express Counter #1 · No Line Wait
                </p>
              </div>

              <div className="space-y-1.5 border-b border-dashed border-[#141A16] pb-3 text-[11.5px]">
                <div className="flex justify-between">
                  <span className="text-[#5C5343]">Member:</span>
                  <span className="font-bold">{activeSenior.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5343]">Account No:</span>
                  <span className="font-bold tabular-nums">{activeSenior.accountNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5343]">Savings Bal:</span>
                  <span className="font-bold tabular-nums">
                    {formatINR(activeSenior.savingsBalance)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5343]">FD Maturity:</span>
                  <span className="font-bold tabular-nums">
                    {formatINR(activeSenior.fdMaturityAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5343]">Next Pension:</span>
                  <span className="font-bold">{activeSenior.pensionNextDate}</span>
                </div>
              </div>

              {/* Printed thermal barcode */}
              <div className="mt-4 flex flex-col items-center">
                <div className="flex h-9 w-48 items-stretch justify-between">
                  {[2, 1, 3, 1, 2, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 3].map(
                    (w, i) => (
                      <span
                        key={i}
                        className="bg-[#141A16]"
                        style={{ width: `${w * 1.8}px` }}
                      />
                    )
                  )}
                </div>
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.14em] text-[#5C5343]">
                  Zero Funds Held · Axis Bank RBI Rail
                </p>
              </div>

              <div className="no-print mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ink-btn flex-1 bg-[#16382C] py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FDFBF7]"
                >
                  Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => setShowSlipModal(false)}
                  className="ink-btn flex-1 bg-[#FDFBF7] py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#141A16]"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="perforated-bottom" />
          </div>
        </div>
      )}
    </div>
  );
}
