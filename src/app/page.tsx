import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAssets, getPricingSettings } from "@/db/repo";
import { listAvailablePaymentMethods } from "@/lib/payments";
import { isQuantityCapable } from "@/lib/assetTypes";
import { ZAR } from "@/lib/format";
import type { AssetType } from "@/lib/types";
import { Hero } from "@/components/home/Hero";
import { Faq } from "@/components/home/Faq";
import { ProductImage } from "@/components/ui/ProductImage";
import { Reveal } from "@/components/ui/Reveal";

const TILES: { type: AssetType; span: string }[] = [
  { type: "mobile_kitchen", span: "md:col-span-4" },
  { type: "fridge", span: "md:col-span-2" },
  { type: "toilet", span: "md:col-span-2" },
  { type: "marquee_tent", span: "md:col-span-4" },
  { type: "chairs", span: "md:col-span-3" },
  { type: "food_warmer", span: "md:col-span-3" },
];

const STEPS = [
  { t: "Choose", d: "Pick the equipment and dates. You see live availability and the price straight away." },
  { t: "Confirm", d: "Review the full cost, agree to the terms and pay. Your dates are held from the moment you book." },
  { t: "Relax", d: "We deliver and set up before your event, then come back and collect when it is over." },
];

export default async function HomePage() {
  const [all, pricing] = await Promise.all([getAssets(), getPricingSettings()]);
  const assets = all.filter((a) => a.active);
  const methods = listAvailablePaymentMethods().map((m) => (m.id === "eft" ? "bank transfer" : m.label));
  const payWith = methods.length > 1 ? `${methods.slice(0, -1).join(", ")} or ${methods[methods.length - 1]}` : methods[0];

  return (
    <>
      <Hero />

      <section id="equipment" className="wrap pt-24 md:pt-36">
        <Reveal>
          <h2 className="max-w-[16ch] font-headline-lg text-title">Take one. Or take the whole setup.</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:mt-14 md:grid-flow-dense md:grid-cols-6 md:gap-5">
          {TILES.map(({ type, span }) => {
            const a = assets.find((x) => x.type === type);
            if (!a) return null;
            return (
              <Reveal key={type} className={span}>
                <Link
                  href={`/book?unit=${type}`}
                  className="group flex h-[440px] flex-col overflow-hidden rounded-2xl bg-surface-container-low transition-shadow duration-500 hover:shadow-tile md:h-[560px]"
                >
                  <div className="p-7 pb-5 md:p-8 md:pb-6">
                    <h3 className="text-2xl font-semibold tracking-tight md:text-[28px]">{a.name}</h3>
                    <p className="mt-2 max-w-[42ch] leading-snug text-on-surface-variant">{a.description}</p>
                    <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
                      <span className="tabular-nums">{ZAR(a.daily_rate)} per {isQuantityCapable(type) ? "chair, per day" : "day"}</span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        Book <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </p>
                  </div>
                  <ProductImage asset={a} className="min-h-0 flex-1" inset="px-8 pb-10 pt-2" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="wrap pt-28 md:pt-40">
        <Reveal><h2 className="font-headline-lg text-title">Three steps, then it turns up.</h2></Reveal>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <Reveal delay={i * 0.1}>
                <div aria-hidden className="h-[3px] w-full bg-outline-variant"><div className="h-full bg-signal" style={{ width: `${((i + 1) / 3) * 100}%` }} /></div>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-on-surface-variant">{s.d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pt-28 md:pt-40">
        <Reveal>
          <div className="on-dark grid overflow-hidden rounded-2xl bg-black text-white md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 py-14 md:p-14">
              <h2 className="font-headline-lg text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.035em]">The price you see is the price you pay.</h2>
              <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-white/70">
                A daily rate for each item, plus delivery worked out from your address. You see the full total before you agree to anything.
              </p>
              <div className="mt-8"><Link href="/book" className="btn-light">Get your price</Link></div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/double-toilet-trailer.jpg" alt="Double toilet trailer with steps and handrails, ready for delivery" loading="lazy" className="h-72 w-full object-cover md:h-full md:min-h-[520px]" />
          </div>
        </Reveal>
      </section>

      <section id="questions" className="wrap pt-28 md:pt-40">
        <div className="grid gap-10 md:grid-cols-[1fr_1.7fr] md:gap-16">
          <h2 className="font-headline-lg text-title">Good to know.</h2>
          <Faq
            items={[
              { q: "What does delivery cost?", a: `${ZAR(pricing.deliveryBaseFee)} plus ${ZAR(pricing.deliveryRatePerKm)} per kilometre from our depot in Soshanguve. That covers delivery, setup and collection, and you see it in your total before you book.` },
              { q: "When is my booking confirmed?", a: "Your dates are held as soon as you book, and confirmed when we receive your payment." },
              { q: "How can I pay?", a: `You can pay by ${payWith}. You choose at checkout.` },
              { q: "What if I need to cancel?", a: "There is no charge if you give us 14 days' notice. After that, the charge depends on how close it is to your event.", href: "/legal/cancellations", link: "See the full policy" },
              { q: "What if something gets damaged?", a: `You are responsible for the equipment while it is with you. You can add a damage waiver for ${ZAR(pricing.waiverFee)}, which covers accidental damage on site.`, href: "/legal/terms", link: "Read the terms" },
            ]}
          />
        </div>
      </section>

      <section className="wrap pb-8 pt-28 text-center md:pt-40">
        <Reveal>
          <h2 className="mx-auto max-w-[14ch] text-balance font-headline-lg text-title">Got a date? Let&apos;s see what&apos;s free.</h2>
          <Link href="/book" className="btn-primary mt-9">Check your dates</Link>
        </Reveal>
      </section>
    </>
  );
}
