import { notFound } from "next/navigation";
import { getBookingById, getInvoiceByBookingId, getCompanySettings } from "@/db/repo";
import { ZAR } from "@/lib/format";
import { PrintButton } from "@/components/ui/PrintButton";
import { prettyDate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: { bookingId: string } }) {
  const [booking, invoice, company] = await Promise.all([
    getBookingById(params.bookingId), getInvoiceByBookingId(params.bookingId), getCompanySettings(),
  ]);
  if (!booking || !invoice) notFound();
  return (
    <div className="wrap max-w-[760px] py-14">
      <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 sm:p-10 space-y-8">
        <header className="flex justify-between items-start border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-1.5">
            <p className="text-lg font-semibold tracking-tight">{company.tradingName}</p>
            <p className="text-sm text-on-surface-variant">Mobile catering equipment hire</p>
            <p className="text-xs text-on-surface-variant">
              {company.legalName}{company.legalName !== company.tradingName ? `, trading as ${company.tradingName}` : ""}
            </p>
            {company.registrationNumber && <p className="text-xs text-on-surface-variant">Reg. no. {company.registrationNumber}</p>}
            {company.vatNumber && <p className="text-xs text-on-surface-variant">VAT no. {company.vatNumber}</p>}
            <p className="text-xs text-on-surface-variant">{company.address}</p>
          </div>
          <div className="text-right flex flex-col gap-1">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">{company.vatNumber ? "Tax invoice" : "Invoice"}</p>
            <p className="font-code-sm text-sm font-bold">{invoice.invoice_number}</p>
          </div>
        </header>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">Billed to</p>
            <p className="font-label-md text-on-surface">{booking.customer}</p>
            <p className="text-on-surface-variant text-sm">{booking.billing_address || booking.delivery_address}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase font-bold text-on-surface-variant tracking-wider">Hire period</p>
            <p className="font-label-md text-on-surface">{prettyDate(booking.start_date)} to {prettyDate(booking.end_date)}</p>
            <p className="text-on-surface-variant text-sm">{booking.days} day{booking.days === 1 ? "" : "s"} on hire</p>
          </div>
        </div>
        <div className="border-y border-outline-variant py-4 space-y-2">
          {invoice.items.map((line, i) => (
            <div key={i} className="flex justify-between">
              <span>{line.label}</span>
              <span className="font-label-md font-bold">{ZAR(line.amount)}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-xl font-headline-md">Total paid</span>
          <span className="text-2xl font-display-lg text-on-surface">{ZAR(invoice.total)}</span>
        </div>
        {company.vatNumber && <p className="text-right text-sm text-on-surface-variant">Includes VAT at 15%: {ZAR(invoice.total - invoice.total / 1.15)}</p>}
        <p className="text-xs text-on-surface-variant">Issued {new Date(invoice.issued_at).toLocaleDateString("en-ZA")}. This invoice is generated after payment verification.</p>
        <p className="text-sm"><PrintButton label="Save or print" /></p>
      </article>
    </div>
  );
}
