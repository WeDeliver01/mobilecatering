import { getCompanySettings, getPricingSettings, getSiteContent } from "@/db/repo";
import { PLACEHOLDER_PHONE } from "./company";
import { ZAR } from "./format";
import { DEFAULT_CONTENT, fillTokens, type ContentDoc } from "./policies";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** A stored document with business details and live prices filled in, ready to show. */
export async function getDocument(slug: string): Promise<(ContentDoc & { updatedAt: string }) | null> {
  const fallback = DEFAULT_CONTENT.find((c) => c.slug === slug);
  const [stored, c, p] = await Promise.all([getSiteContent(slug), getCompanySettings(), getPricingSettings()]);
  const doc = stored ?? fallback;
  if (!doc) return null;
  const phone = c.phone.trim() === PLACEHOLDER_PHONE ? "" : c.phone.trim();
  const body = fillTokens(doc.body, {
    legalName: c.legalName, tradingName: c.tradingName, registrationNumber: c.registrationNumber,
    directors: c.directors, informationOfficer: c.informationOfficer, vatNumber: c.vatNumber,
    address: c.address, email: c.email, phone, site: SITE_URL.replace(/^https?:\/\//, ""),
    contact: [c.email.trim(), phone].filter(Boolean).join(" or ") || "using the details on our website",
    baseFee: ZAR(p.deliveryBaseFee), ratePerKm: ZAR(p.deliveryRatePerKm), waiverFee: ZAR(p.waiverFee),
  });
  return { slug, title: doc.title, body, updatedAt: stored?.updated_at ?? "" };
}

/** Exactly what a customer agrees to when booking: the hire terms plus the cancellation policy they include. */
export async function currentTerms(): Promise<{ title: string; body: string }> {
  const [terms, cancellations] = await Promise.all([getDocument("terms"), getDocument("cancellations")]);
  return {
    title: terms?.title ?? "Terms of hire",
    body: `${terms?.body ?? ""}\n\n## ${cancellations?.title ?? "Cancellations"}\n\n${cancellations?.body ?? ""}`,
  };
}
