import type { Metadata } from "next";
import { getAssets, getPricingSettings, getCompanySettings } from "@/db/repo";
import { currentTerms } from "@/lib/legal";
import { listAvailablePaymentMethods } from "@/lib/payments";
import { PLACEHOLDER_PHONE } from "@/lib/company";
import { BookingClient } from "@/components/booking/BookingClient";
import { iso, today, addDays } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Book",
  description: "Check live availability, see the full price and book event equipment in Gauteng.",
};

export default async function BookPage({ searchParams }: { searchParams: { unit?: string } }) {
  const [assets, pricing, terms, company] = await Promise.all([
    getAssets(), getPricingSettings(), currentTerms(), getCompanySettings(),
  ]);
  const active = assets.filter((a) => a.active);
  const t = today();
  return (
    <BookingClient
      assets={active}
      initialType={active.find((a) => a.type === searchParams.unit)?.type ?? null}
      pricing={pricing}
      initialStart={iso(addDays(t, 1))}
      initialEnd={iso(addDays(t, 3))}
      minDate={iso(t)}
      termsTitle={terms.title}
      termsBody={terms.body}
      paymentMethods={listAvailablePaymentMethods()}
      phone={company.phone === PLACEHOLDER_PHONE ? "" : company.phone}
      email={company.email}
      bank={{
        bankName: company.bankName, bankAccountName: company.bankAccountName,
        bankAccountNumber: company.bankAccountNumber, bankBranchCode: company.bankBranchCode,
      }}
    />
  );
}
