export type MemberRole = "senior" | "farmer" | "shg";

export type TxType =
  | "Pension Credit"
  | "Pension Withdrawal"
  | "Loan Repayment"
  | "SHG Deposit"
  | "FD Renewal"
  | "Subsidy Credit"
  | "Cash Deposit";

export interface CoopMember {
  id: string;
  passbookId: string;
  name: string;
  nameKn: string;
  nameHi: string;
  role: MemberRole;
  roleLabel: string;
  village: string;
  accountType: string;
  balance: number;
  pensionAmount?: number;
  nextPensionDate?: string;
  fdAmount?: number;
  fdMaturityDate?: string;
  loanRemaining?: number;
  avatarInitials: string;
  accentColor: string;
  lastUpdated: string;
}

export interface LedgerSourceRow {
  id: string;
  folioLine: string;
  date: string;
  handwrittenText: string;
  handwrittenAmount: string;
  memberId: string;
  memberName: string;
  passbookId: string;
  txType: TxType;
  amount: number;
  direction: "credit" | "debit";
  confidence: number;
  anomaly?: string;
  anomalyType?: "smudge" | "mismatch";
  rotation: number;
  stampText?: string;
  inkColor: string;
}

export interface DigitalEntry {
  id: string;
  source: "magic-lens" | "voice" | "upload";
  memberId: string;
  memberName: string;
  passbookId: string;
  txType: TxType;
  amount: number;
  direction: "credit" | "debit";
  status: "settled" | "anomaly" | "processing";
  anomalyNote?: string;
  utr: string;
  timestamp: string;
  rawTranscript?: string;
  ledgerRowId?: string;
}

export interface PacketJourney {
  id: string;
  entryId: string;
  memberName: string;
  txType: TxType;
  amount: number;
  direction: "credit" | "debit";
  utr: string;
  phase:
    | "idle"
    | "to-waiter"
    | "encrypting"
    | "to-kitchen"
    | "settling"
    | "returning"
    | "settled";
  startedAt: number;
}

export interface CoopState {
  members: CoopMember[];
  entries: DigitalEntry[];
  scannedRowIds: string[];
  resolvedRowIds: string[];
  nextTokenNumber: number;
}
