import Link from "next/link";
import { getQuoteByCode, expireOldQuotes, getCompanySettings } from "@/db/repo";
import { currentTerms } from "@/lib/legal";
import { listAvailablePaymentMethods } from "@/lib/payments";
import { QuoteView } from "@/components/booking/QuoteView";
import { Icon } from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

export default async function QuotePage({ params }: { params: { code: string } }) {
  await expireOldQuotes();
  const [quote, terms, company] = await Promise.all([
    getQuoteByCode(params.code), currentTerms(), getCompanySettings(),
  ]);

  if (!quote) {
    return (
      <div className="max-w-xl mx-auto px-container-padding py-stack-lg">
        <div className="bg-surface-container-lowest rounded-2xl bg-surface-container-low overflow-hidden">
          <div className="p-8 text-center space-y-3">
            <span className="inline-flex w-12 h-12 rounded-xl bg-error-container text-error items-center justify-center">
              <Icon name="search_off" fill />
            </span>
            <h1 className="font-headline-md text-headline-md">Quote not found</h1>
            <p className="text-on-surface-variant font-body-md">
              We could not find a quote with reference <span className="font-code-sm">{params.code}</span>.
            </p>
            <Link href="/book" className="btn-primary">
              Start a new booking
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <QuoteView
      quote={quote} termsTitle={terms.title} termsBody={terms.body}
      paymentMethods={listAvailablePaymentMethods()}
      bank={{
        bankName: company.bankName, bankAccountName: company.bankAccountName,
        bankAccountNumber: company.bankAccountNumber, bankBranchCode: company.bankBranchCode,
      }}
    />
  );
}
