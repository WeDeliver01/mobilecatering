import type { Metadata } from "next";
import Link from "next/link";
import { getDocument } from "@/lib/legal";
import { PolicyBody } from "@/components/ui/PolicyBody";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const about = await getDocument("about");
  return (
    <div className="wrap pt-16 md:pt-24">
      <h1 className="max-w-[14ch] font-display-lg text-display-lg">{about?.title || "About"}</h1>
      <div className="mt-12 grid items-start gap-12 md:mt-16 md:grid-cols-2 md:gap-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/mobile-kitchen.webp" alt="Mobile kitchen trailer with its serving hatch open" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        <div className="md:pt-2">
          <PolicyBody body={about?.body ?? ""} />
          <Link href="/book" className="btn-primary mt-10">Check your dates</Link>
        </div>
      </div>
    </div>
  );
}
