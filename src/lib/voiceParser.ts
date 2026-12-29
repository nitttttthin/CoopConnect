import { CoopMember, TxType } from "./types";

export interface ParsedVoiceEntry {
  member: CoopMember;
  txType: TxType;
  amount: number;
  direction: "credit" | "debit";
  accountLabel: string;
  confidence: number;
  rawText: string;
}

export function parseVoiceTranscript(
  rawText: string,
  members: CoopMember[]
): ParsedVoiceEntry {
  const lower = rawText.toLowerCase();

  // Match member by name, first name, or localized name
  let matched = members.find((m) => {
    const firstName = m.name.split(" ")[0].toLowerCase();
    return (
      lower.includes(m.name.toLowerCase()) ||
      lower.includes(firstName) ||
      lower.includes(m.nameKn.toLowerCase()) ||
      lower.includes(m.nameHi.toLowerCase()) ||
      (m.role === "shg" && (lower.includes("shg") || lower.includes("group") || lower.includes("sangha") || lower.includes("ಮಹಿಳಾ") || lower.includes("समूह")))
    );
  });

  if (!matched) {
    matched = members[0];
  }

  // Extract ₹ amount (supports 4,500 / 4500 / rs 1500 / etc.)
  const amountMatch = rawText.replace(/,/g, "").match(/(?:₹|rs\.?|inr|\s)?(\d{2,6})/i);
  const amount = amountMatch ? Math.max(100, parseInt(amountMatch[1], 10)) : 1500;

  // Classify transaction type & direction
  let txType: TxType = "Cash Deposit";
  let direction: "credit" | "debit" = "credit";

  if (lower.includes("withdraw") || lower.includes("w/d") || lower.includes("ನಗದು ಪಡೆ") || lower.includes("निकासी") || lower.includes("निकाला")) {
    direction = "debit";
    txType = lower.includes("pension") || lower.includes("ಪೆನ್ಶನ್") || lower.includes("पेंशन")
      ? "Pension Withdrawal"
      : "Pension Withdrawal";
  } else if (lower.includes("pension") || lower.includes("ಪೆನ್ಶನ್") || lower.includes("पेंशन")) {
    txType = "Pension Credit";
    direction = "credit";
  } else if (lower.includes("loan") || lower.includes("fertilizer") || lower.includes("seed") || lower.includes("ಸಾಲ") || lower.includes("ऋण") || lower.includes("खाद")) {
    txType = "Loan Repayment";
    direction = "credit";
  } else if (lower.includes("fd") || lower.includes("fixed") || lower.includes("renewal") || lower.includes("ಠೇವಣಿ") || lower.includes("एफडी")) {
    txType = "FD Renewal";
    direction = "credit";
  } else if (lower.includes("shg") || lower.includes("group") || lower.includes("saved") || lower.includes("thrift")) {
    txType = "SHG Deposit";
    direction = "credit";
  } else if (lower.includes("subsidy")) {
    txType = "Subsidy Credit";
    direction = "credit";
  }

  return {
    member: matched,
    txType,
    amount,
    direction,
    accountLabel: `${matched.passbookId} · ${matched.accountType}`,
    confidence: amountMatch ? 98 : 86,
    rawText: rawText.trim(),
  };
}
