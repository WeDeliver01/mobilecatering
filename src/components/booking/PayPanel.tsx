"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { PaymentMethod } from "@/lib/payments";
import { ZAR } from "@/lib/format";

export interface BankDetails {
  bankName: string; bankAccountName: string; bankAccountNumber: string; bankBranchCode: string;
  popEmail: string; // where customers send proof of payment
}

// What a customer does next once a booking exists.
export function PayPanel({ reference, amount, method, checkoutUrl, bank }: {
  reference: string; amount: number; method: PaymentMethod; checkoutUrl: string | null; bank: BankDetails;
}) {
  if (checkoutUrl) return <a href={checkoutUrl} className="btn-primary w-full">Continue to secure payment</a>;
  if (method !== "eft") return null;
  const mailto = `mailto:${bank.popEmail}?subject=${encodeURIComponent(`Proof of payment ${reference}`)}`;
  return (
    <div className="space-y-5 rounded-xl bg-surface-container-low p-5 text-[15px]">
      <div>
        <p className="font-semibold">1. Pay by bank transfer (EFT)</p>
        <dl className="mt-3 space-y-1">
          <Detail k="Amount" v={ZAR(amount)} copy={amount.toFixed(2)} />
          {bank.bankAccountNumber ? (
            <>
              <Detail k="Bank" v={bank.bankName} />
              <Detail k="Account holder" v={bank.bankAccountName} />
              <Detail k="Account number" v={bank.bankAccountNumber} copy={bank.bankAccountNumber} />
              <Detail k="Branch code" v={bank.bankBranchCode} copy={bank.bankBranchCode} />
            </>
          ) : null}
          <Detail k="Reference" v={reference} copy={reference} />
        </dl>
        {!bank.bankAccountNumber && <p className="mt-2 text-on-surface-variant">We will send you our bank details.</p>}
      </div>
      <div>
        <p className="font-semibold">2. Send your proof of payment</p>
        <p className="mt-1 leading-relaxed text-on-surface-variant">
          Email it to <a href={mailto} className="break-words font-medium text-on-surface underline underline-offset-4">{bank.popEmail}</a> with {reference} in the subject.
          We confirm your booking once the payment shows in our account.
        </p>
      </div>
    </div>
  );
}

function Detail({ k, v, copy }: { k: string; v: string; copy?: string }) {
  const [copied, setCopied] = useState(false);
  if (!v) return null;
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(copy ?? v);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked: the text is still selectable */ }
  };
  return (
    <div className="flex min-h-[36px] items-center gap-3">
      <dt className="w-[118px] shrink-0 text-on-surface-variant">{k}</dt>
      <dd className="min-w-0 flex-1 select-all break-words font-medium tabular-nums">{v}</dd>
      {copy && (
        <button type="button" onClick={onCopy} aria-label={copied ? `${k} copied` : `Copy ${k.toLowerCase()}`} className="no-print grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-black/5">
          {copied ? <Check aria-hidden className="h-4 w-4 text-tertiary" /> : <Copy aria-hidden className="h-4 w-4 text-on-surface-variant" />}
        </button>
      )}
    </div>
  );
}
