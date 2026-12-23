import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/policies";
import { getDocument } from "@/lib/legal";
import { headingId, PolicyBody } from "@/components/ui/PolicyBody";
import { PrintButton } from "@/components/ui/PrintButton";

const find = (slug: string) => POLICIES.find((p) => p.slug === slug);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = find(params.slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function PolicyPage({ params }: { params: { slug: string } }) {
  if (!find(params.slug)) notFound();
  const doc = await getDocument(params.slug);
  if (!doc) notFound();
  const headings = doc.body.split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
  return (
    <div className="wrap py-14 md:py-20">
      <div className="grid gap-12 lg:grid-cols-[240px_minmax(0,680px)] lg:gap-20">
        <aside className="no-print hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 space-y-2.5 text-sm text-on-surface-variant">
            <Link href="/legal" className="mb-5 block font-medium text-on-surface hover:underline">All policies</Link>
            {headings.map((h) => (
              <a key={h} href={`#${headingId(h)}`} className="block leading-snug hover:text-on-surface">{h}</a>
            ))}
          </nav>
        </aside>
        <article>
          <Link href="/legal" className="no-print text-sm text-on-surface-variant hover:underline lg:hidden">All policies</Link>
          <h1 className="mt-3 font-headline-lg text-title lg:mt-0">{doc.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-on-surface-variant">
            {doc.updatedAt && (
              <p>Last updated {new Date(doc.updatedAt).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" })}</p>
            )}
            <PrintButton label="Save or print" />
          </div>
          <div className="mt-10"><PolicyBody body={doc.body} /></div>
        </article>
      </div>
    </div>
  );
}
