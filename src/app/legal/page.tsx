import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { POLICIES } from "@/lib/policies";
import { getCompanySettings } from "@/db/repo";

export const metadata: Metadata = { title: "Legal", description: "Terms of hire, privacy, refunds and access to information." };

export default async function LegalIndex() {
  const c = await getCompanySettings();
  const facts: [string, string][] = [
    ["Legal name", c.legalName], ["Trading as", c.tradingName], ["Registration number", c.registrationNumber],
    ["Directors", c.directors], ["VAT number", c.vatNumber], ["Address", c.address], ["Email", c.email], ["Phone", c.phone],
  ];
  return (
    <div className="wrap max-w-[860px] py-16 md:py-24">
      <h1 className="font-headline-lg text-title">Legal</h1>
      <p className="mt-4 text-xl text-on-surface-variant">Written to be read. Start wherever you like.</p>
      <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
        {POLICIES.map((p) => (
          <li key={p.slug}>
            <Link href={`/legal/${p.slug}`} className="group flex items-center justify-between gap-6 py-6">
              <span>
                <span className="block text-xl font-semibold tracking-tight">{p.name}</span>
                <span className="mt-1 block text-on-surface-variant">{p.summary}</span>
              </span>
              <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-on-surface-variant transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-16 text-xl font-semibold tracking-tight">Company details</h2>
      <dl className="mt-4 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-[180px_1fr]">
        {facts.filter(([, v]) => v.trim()).map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-on-surface-variant">{k}</dt>
            <dd className="mb-2 sm:mb-0">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
