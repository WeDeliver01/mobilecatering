import { notFound } from "next/navigation";
import { getConsentByOrderId, getCompanySettings } from "@/db/repo";

import { PolicyBody } from "@/components/ui/PolicyBody";
import { PrintButton } from "@/components/ui/PrintButton";

export const dynamic = "force-dynamic";

export default async function ConsentPage({ params }: { params: { orderId: string } }) {
  const [consent, company] = await Promise.all([getConsentByOrderId(params.orderId), getCompanySettings()]);
  if (!consent) notFound();

  const agreedAt = new Date(consent.agreed_at);

  return (
    <div className="wrap max-w-[760px] py-14">
      <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 sm:p-10 space-y-8">
        <header className="flex justify-between items-start border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-1.5">
            <p className="text-lg font-semibold tracking-tight">{company.tradingName}</p>
            <p className="text-sm text-on-surface-variant">Record of Terms &amp; Policies agreement</p>
          </div>
          <div className="text-right flex flex-col gap-1">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Order reference</p>
            <p className="font-code-sm text-sm font-bold">#{params.orderId.slice(0, 8).toUpperCase()}</p>
          </div>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">Agreed by</p>
            <p className="font-label-md text-on-surface">{consent.customer_name}</p>
            {consent.customer_email && <p className="text-on-surface-variant text-sm">{consent.customer_email}</p>}
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">Agreed on</p>
            <p className="font-label-md text-on-surface">{agreedAt.toLocaleDateString("en-ZA", { timeZone: "Africa/Johannesburg" })} {agreedAt.toLocaleTimeString("en-ZA", { timeZone: "Africa/Johannesburg" })}</p>
            <p className="text-on-surface-variant text-sm capitalize">
              Method: {consent.method === "signature" ? "On-device signature" : "Checkbox confirmation"}
            </p>
          </div>
        </div>

        {consent.method === "signature" && consent.signature_data_url && (
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">Signature</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={consent.signature_data_url}
              alt={`Signature of ${consent.customer_name}`}
              className="border border-outline-variant rounded-lg bg-white max-w-xs"
            />
          </div>
        )}

        <div className="border-t border-outline-variant pt-6 space-y-4">
          <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">
            {consent.terms_title || "Terms & Policies"} (as agreed to)
          </p>
          <PolicyBody body={consent.terms_body} compact />
        </div>

        <p className="text-sm text-on-surface-variant"><PrintButton label="Save or print this record" /></p>
      </article>
    </div>
  );
}
