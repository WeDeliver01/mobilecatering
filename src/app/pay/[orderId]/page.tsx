import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBookingsByOrderId, getCompanySettings, getInvoiceByOrderId, getPaymentByOrderId } from "@/db/repo";
import { bankDetails } from "@/lib/company";
import { prettyDate } from "@/lib/dates";
import { PayPanel } from "@/components/booking/PayPanel";
import { PrintButton } from "@/components/ui/PrintButton";
import { StatusPill } from "@/components/ui/StatusPill";

export const metadata: Metadata = { title: "Payment details" };

// A lasting page with everything needed to pay, so closing the confirmation loses nothing.
export default async function PayPage({ params }: { params: { orderId: string } }) {
  const [payment, bookings, company, invoice] = await Promise.all([
    getPaymentByOrderId(params.orderId), getBookingsByOrderId(params.orderId), getCompanySettings(), getInvoiceByOrderId(params.orderId),
  ]);
  if (!payment || bookings.length === 0) notFound();
  const first = bookings[0];
  const paid = payment.status === "paid";
  const cancelled = first.status === "cancelled";

  return (
    <div className="wrap max-w-[600px] py-14 md:py-20">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-headline-lg text-title">{paid ? "Payment received" : cancelled ? "Booking cancelled" : "Pay for your booking"}</h1>
        <StatusPill status={first.status} />
      </div>
      <p className="mt-3 text-xl text-on-surface-variant">
        {payment.reference}, {prettyDate(first.start_date)} to {prettyDate(first.end_date)}
      </p>
      <div className="mt-8 space-y-6">
        {paid && <p className="text-[17px]">Thank you. Your booking is confirmed.</p>}
        {paid && invoice && <a href={`/invoice/${invoice.booking_id}`} className="btn-primary">View your invoice</a>}
        {cancelled && !paid && <p className="text-[17px]">Please do not pay for this booking. Contact us if you think this is a mistake.</p>}
        {!paid && !cancelled && <PayPanel reference={payment.reference} amount={payment.amount} method="eft" checkoutUrl={null} bank={bankDetails(company)} />}
        <div className="flex flex-wrap gap-6 text-sm">
          <PrintButton label="Save or print" />
          <a href={`/consent/${params.orderId}`} className="font-medium underline underline-offset-4">Terms you agreed to</a>
        </div>
      </div>
    </div>
  );
}
