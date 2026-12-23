import type { PaymentMethod } from "@/lib/payments";

export interface BankDetails { bankName: string; bankAccountName: string; bankAccountNumber: string; bankBranchCode: string }

// What a customer does next once a booking exists.
export function PayPanel({ reference, method, checkoutUrl, bank }: {
  reference: string; method: PaymentMethod; checkoutUrl: string | null; bank: BankDetails;
}) {
  if (checkoutUrl) return <a href={checkoutUrl} className="btn-primary w-full">Continue to secure payment</a>;
  if (method !== "eft") return null;
  const rows = [
    ["Bank", bank.bankName], ["Account holder", bank.bankAccountName], ["Account number", bank.bankAccountNumber],
    ["Branch code", bank.bankBranchCode], ["Reference", reference],
  ].filter(([, v]) => v);
  return (
    <div className="rounded-xl bg-surface-container-low p-5 text-[15px]">
      <p className="font-semibold">Pay by bank transfer</p>
      {bank.bankAccountNumber ? (
        <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-1.5">
          {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-on-surface-variant">{k}</dt><dd className="font-medium">{v}</dd></div>)}
        </dl>
      ) : (
        <p className="mt-2 text-on-surface-variant">We will send you our bank details. Please use {reference} as your payment reference.</p>
      )}
    </div>
  );
}
