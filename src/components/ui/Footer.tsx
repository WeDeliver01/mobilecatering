import Link from "next/link";
import type { CompanySettings } from "@/lib/company";
import { POLICIES } from "@/lib/policies";

const link = "hover:text-on-surface hover:underline";

export function Footer({ company: c }: { company: CompanySettings }) {
  return (
    <footer className="no-print mt-24 bg-surface-container-low text-[13px] leading-relaxed text-on-surface-variant">
      <div className="wrap py-12">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
          <div>
            <p className="font-medium text-on-surface">Hire</p>
            <ul className="mt-3 space-y-2">
              <li><Link className={link} href="/#equipment">Equipment</Link></li>
              <li><Link className={link} href="/book">Check dates and book</Link></li>
              <li><Link className={link} href="/#how-it-works">How it works</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-on-surface">Company</p>
            <ul className="mt-3 space-y-2">
              <li><Link className={link} href="/about">About</Link></li>
              <li><Link className={link} href="/gallery">Gallery</Link></li>
              <li><Link className={link} href="/#questions">Questions</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-on-surface">Legal</p>
            <ul className="mt-3 space-y-2">
              {POLICIES.map((p) => <li key={p.slug}><Link className={link} href={`/legal/${p.slug}`}>{p.name}</Link></li>)}
            </ul>
          </div>
          <address className="not-italic">
            <p className="font-medium text-on-surface">Contact</p>
            <ul className="mt-3 space-y-2">
              {c.phone && <li><a className={link} href={`tel:${c.phone.replace(/[^+\d]/g, "")}`}>{c.phone}</a></li>}
              {c.email && <li><a className={`${link} break-words`} href={`mailto:${c.email}`}>{c.email}</a></li>}
              {c.address && <li>{c.address}</li>}
            </ul>
          </address>
        </div>
        <p className="mt-12 border-t border-outline pt-5">
          © {new Date().getFullYear()} {c.legalName}{c.legalName !== c.tradingName && `, trading as ${c.tradingName}`}.
          {c.registrationNumber && ` Reg. no. ${c.registrationNumber}.`}{c.vatNumber && ` VAT no. ${c.vatNumber}.`}
        </p>
      </div>
    </footer>
  );
}
