"use client";

import { useState } from "react";
import Link from "next/link";
import type { Quote } from "@/lib/types";
import { ZAR } from "@/lib/format";
import { prettyDate } from "@/lib/dates";
import { Icon } from "@/components/ui/Icon";
import { StatusPill } from "@/components/ui/StatusPill";
import { PrintButton } from "@/components/ui/PrintButton";
import { convertQuoteAction, previewQuoteAction, type ConsentInput, type OrderPreview } from "@/app/actions";
import { ReviewDialog, type ConsentResult } from "@/components/booking/ReviewDialog";
import { PayPanel, type BankDetails } from "@/components/booking/PayPanel";
import type { PaymentMethod } from "@/lib/payments";

export function QuoteView({
  quote, termsTitle, termsBody, paymentMethods, bank,
}: {
  quote: Quote;
  termsTitle: string;
  termsBody: string;
  paymentMethods: { id: PaymentMethod; label: string }[];
  bank: BankDetails;
}) {
  const s = quote.snapshot_json;
  const [status, setStatus] = useState(quote.status);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<OrderPreview | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(paymentMethods[0]?.id ?? "eft");
  const [booked, setBooked] = useState<{ orderId: string; amount: number; reference: string; checkoutUrl: string | null; method: PaymentMethod } | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true); setError(null);
    try { await work(); } catch { setError("Something went wrong on our side. Please try again."); } finally { setBusy(false); }
  };
  const review = () => run(async () => {
    const res = await previewQuoteAction(quote.quote_code);
    if (res.ok) setPreview(res.preview); else setError(res.error);
  });
  const convert = (consentResult: ConsentResult) => run(async () => {
    const consent: ConsentInput = { ...consentResult, termsTitle, termsBody };
    const res = await convertQuoteAction(quote.quote_code, consent, paymentMethod);
    if (!res.ok) { setError(res.error); return; }
    setPreview(null);
    setStatus("converted");
    setBooked({ orderId: res.orderId, amount: res.total, reference: res.paymentReference, checkoutUrl: res.checkoutUrl ?? null, method: res.paymentMethod });
  });

  const facts = [
    { label: "Delivery", value: `${prettyDate(s.start_date)}${s.delivery_time ? `, ${s.delivery_time}` : ""}` },
    { label: "Collection", value: `${prettyDate(s.end_date)}${s.collection_time ? `, ${s.collection_time}` : ""}` },
    { label: "Address", value: s.delivery_address },
    { label: "Event", value: s.event_type },
    { label: "Name", value: s.customer },
    { label: "Contact", value: [s.customer_phone, s.customer_email].filter(Boolean).join(", ") },
  ];

  return (
    <div className="wrap max-w-[660px] py-14 md:py-20">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-headline-lg text-title">Your quote</h1>
        <StatusPill status={status} />
      </div>
      <p className="mt-2 text-xl text-on-surface-variant">
        {quote.quote_code}{status === "active" && `, valid until ${prettyDate(quote.expires_at)}`}
      </p>

      <div className="mt-10 space-y-2.5 text-[17px]">
        {s.items.map((item, i) => (
          <Row key={i} k={`${item.asset_name}${item.quantity > 1 ? ` x${item.quantity}` : ""}, ${s.days} day${s.days > 1 ? "s" : ""}`} v={ZAR(item.daily_rate * s.days * (item.quantity ?? 1))} />
        ))}
        <Row k="Delivery, setup and collection" v={ZAR(s.delivery_fee)} />
        {s.waiver && <Row k="Damage waiver" v={ZAR(s.waiver_fee)} />}
        <div className="flex items-baseline justify-between border-t border-outline pt-4">
          <span className="font-semibold">Total</span>
          <span className="text-3xl font-semibold tabular-nums tracking-tight">{ZAR(s.price_total)}</span>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-[110px_1fr] gap-x-4 gap-y-2 rounded-xl bg-surface-container-low p-6 text-[15px]">
        {facts.filter((f) => f.value).map((f) => (
          <div key={f.label} className="contents"><dt className="text-on-surface-variant">{f.label}</dt><dd className="break-words">{f.value}</dd></div>
        ))}
      </dl>

      <div className="mt-8 space-y-5">
        {error && !preview && <p role="alert" className="flex items-start gap-2 text-sm text-error"><Icon name="error" className="mt-0.5 text-base" />{error}</p>}
        {status === "active" && (
          <div className="no-print space-y-5">
            {paymentMethods.length > 1 && (
              <fieldset>
                <legend className="mb-3 font-medium">How would you like to pay?</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  {paymentMethods.map((m) => (
                    <label key={m.id} className="flex min-h-[44px] cursor-pointer items-center gap-2.5">
                      <input type="radio" name="payment" checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="h-4 w-4 accent-black" />
                      {m.id === "eft" ? "Bank transfer" : m.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <button type="button" onClick={review} disabled={busy} className="btn-primary w-full">{busy && !preview ? "Checking..." : "Review and book"}</button>
            <p className="text-center text-sm text-on-surface-variant">A quote does not hold your dates.</p>
          </div>
        )}
        {booked && (
          <>
            <p className="flex items-center gap-2 text-lg font-medium"><Icon name="check_circle" className="text-2xl text-tertiary" />Booked. Your reference is {booked.reference}.</p>
            <PayPanel reference={booked.reference} amount={booked.amount} method={booked.method} checkoutUrl={booked.checkoutUrl} bank={bank} />
            {!booked.checkoutUrl && <a href={`/pay/${booked.orderId}`} className="btn-primary w-full">Open and save payment page</a>}
          </>
        )}
        {status === "converted" && !booked && <p className="text-on-surface-variant">This quote has already been booked.</p>}
        {status === "expired" && (
          <p className="text-on-surface-variant">This quote has expired. <Link href="/book" className="text-on-surface underline underline-offset-4">Start a new one</Link> for current prices and dates.</p>
        )}
        <div className="text-sm"><PrintButton label="Save or print" /></div>
      </div>

      {preview && (
        <ReviewDialog preview={preview} facts={facts} termsBody={termsBody} busy={busy} error={error} onAgree={convert} onCancel={() => { setPreview(null); setError(null); }} />
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-6"><span className="text-on-surface-variant">{k}</span><span className="tabular-nums">{v}</span></div>;
}
