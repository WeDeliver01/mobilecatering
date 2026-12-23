import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "./globals.css";
import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { getCompanySettings } from "@/db/repo";
import { PLACEHOLDER_PHONE } from "@/lib/company";

const DESCRIPTION =
  "Hire mobile fridges, kitchens, toilets, food warmers, marquee tents and chairs. Delivered, set up and collected anywhere in Gauteng.";

export async function generateMetadata(): Promise<Metadata> {
  const { tradingName } = await getCompanySettings();
  const title = `${tradingName} | Event equipment hire in Gauteng`;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: title, template: `%s | ${tradingName}` },
    description: DESCRIPTION,
    openGraph: { type: "website", locale: "en_ZA", siteName: tradingName, title, description: DESCRIPTION, images: ["/images/mobile-kitchen.webp"] },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

// Branding comes from the embedded database, which static-generation workers
// cannot open at the same time, so every route renders on request.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const company = await getCompanySettings();
  const phone = company.phone.trim() === PLACEHOLDER_PHONE ? "" : company.phone;
  return (
    <html lang="en-ZA">
      <head>
        <noscript><style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style></noscript>
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:shadow-tile">
          Skip to content
        </a>
        <TopNav brandName={company.tradingName} phone={phone} />
        <main id="main" className="flex-grow">{children}</main>
        <Footer company={{ ...company, phone }} />
      </body>
    </html>
  );
}
