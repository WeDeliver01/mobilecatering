"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Switch from "@radix-ui/react-switch";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus } from "lucide-react";
import type { Asset, AssetType, AvailabilityResult, AvailabilityVerdict } from "@/lib/types";
import { EVENT_TYPES } from "@/lib/types";
import type { PricingSettings } from "@/lib/pricing";
import { computePrice, deliveryFeeForDistance } from "@/lib/pricing";
import { DEPOT, haversineKm } from "@/lib/geo";
import { billedDays, prettyDate } from "@/lib/dates";
import { ZAR } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { ProductImage } from "@/components/ui/ProductImage";
import { AddressAutocomplete } from "@/components/booking/AddressAutocomplete";
import {
  createBookingAction, createQuoteAction, convertQuoteAction, previewOrderAction, previewQuoteAction,
  type BookingInput, type ConsentInput, type OrderPreview,
} from "@/app/actions";
import { ReviewDialog, type ConsentResult } from "@/components/booking/ReviewDialog";
import { PayPanel, type BankDetails } from "@/components/booking/PayPanel";
import { DatePicker, type CalendarDayInfo } from "@/components/booking/DatePicker";
import type { PaymentMethod } from "@/lib/payments";
import { ASSET_TYPES, isQuantityCapable } from "@/lib/assetTypes";

type PendingAction = { kind: "book"; preview: OrderPreview } | { kind: "convert"; code: string; preview: OrderPreview };

type Result =
  | { kind: "booking"; orderId: string; paymentReference: string; paymentMethod: PaymentMethod; checkoutUrl: string | null; total: number }
  | { kind: "quote"; code: string; expires: string };

export function BookingClient({
  assets, initialType, initialStart, initialEnd, minDate, pricing, termsTitle, termsBody, paymentMethods, bank, phone, email,
}: {
  assets: Asset[];
  initialType: AssetType | null;
  initialStart: string;
  initialEnd: string;
  minDate: string;
  pricing: PricingSettings;
  termsTitle: string;
  termsBody: string;
  paymentMethods: { id: PaymentMethod; label: string }[];
  bank: BankDetails;
  phone: string;
  email: string;
}) {
  const types = useMemo(
    () => ASSET_TYPES.filter((t) => assets.some((a) => a.type === t)),
    [assets]
  );
  const firstAssetOfType = (t: AssetType) => assets.find((a) => a.type === t);

  const [selectedTypes, setSelectedTypes] = useState<AssetType[]>(initialType ? [initialType] : []);
  const [quantities, setQuantities] = useState<Partial<Record<AssetType, number>>>({});
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [deliveryTime, setDeliveryTime] = useState("09:00");
  const [collectionTime, setCollectionTime] = useState("17:00");
  const [waiver, setWaiver] = useState(false); // an optional extra must be opted into, never pre-selected (CPA s31)
  const [address, setAddress] = useState("");
  const [addressCoords, setAddressCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [eventType, setEventType] = useState("");
  const [siteContact, setSiteContact] = useState("");
  const [fullName, setFullName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [billingDifferent, setBillingDifferent] = useState(false);
  const [billingAddress, setBillingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(paymentMethods[0]?.id ?? "eft");

  const [availByType, setAvailByType] = useState<Record<string, AvailabilityResult | null>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const selectedAssets = selectedTypes.map((t) => firstAssetOfType(t)).filter((a): a is Asset => !!a);

  const toggleType = (t: AssetType) => {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
    if (isQuantityCapable(t)) {
      setQuantities((prev) => (prev[t] != null ? prev : { ...prev, [t]: 1 }));
    }
  };

  const setQuantity = (t: AssetType, qty: number) => {
    setQuantities((prev) => ({ ...prev, [t]: Math.max(1, Math.floor(qty) || 1) }));
  };

  const quantityFor = (t: AssetType) => (isQuantityCapable(t) ? quantities[t] ?? 1 : 1);

  // Per-day "fully booked" / "limited" map for the date-picker calendars,
  // merged across every currently selected type (the whole order needs all
  // of them on the same dates, so a day unavailable for any one of them is
  // unavailable for the booking). Fetched a month at a time and cached, so
  // flipping between months already seen costs nothing.
  const [calendarByDate, setCalendarByDate] = useState<Record<string, CalendarDayInfo>>({});
  const loadedMonthsRef = useRef<Set<string>>(new Set());
  const selectedTypesKey = selectedTypes.join(",");

  useEffect(() => {
    loadedMonthsRef.current = new Set();
    setCalendarByDate({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTypesKey]);

  const ensureCalendarMonth = (monthStart: string, monthEnd: string) => {
    if (selectedTypes.length === 0) return;
    const key = `${selectedTypesKey}|${monthStart.slice(0, 7)}`;
    if (loadedMonthsRef.current.has(key)) return;
    loadedMonthsRef.current.add(key);
    fetch(`/api/availability/calendar?types=${selectedTypesKey}&start=${monthStart}&end=${monthEnd}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { days: (CalendarDayInfo & { date: string })[] }) => {
        setCalendarByDate((prev) => {
          const next = { ...prev };
          for (const d of data.days) next[d.date] = { fullyBooked: d.fullyBooked, limited: d.limited };
          return next;
        });
      })
      .catch(() => { loadedMonthsRef.current.delete(key); });
  };

  useEffect(() => {
    let cancel = false;
    const id = setTimeout(async () => {
      const entries = await Promise.all(
        selectedTypes.map(async (t) => {
          try {
            const r = await fetch(`/api/availability?type=${t}&start=${start}&end=${end}`, { cache: "no-store" });
            return [t, (await r.json()) as AvailabilityResult] as const;
          } catch {
            return [t, null] as const;
          }
        })
      );
      if (!cancel) setAvailByType(Object.fromEntries(entries));
    }, 250);
    return () => { cancel = true; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTypes.join(","), start, end]);

  const days = billedDays(start, end);
  // Live estimate only (straight-line x 1.3, no API call). The authoritative
  // fee is computed server-side from real driving distance on submit.
  const estimatedDistanceKm = addressCoords
    ? haversineKm(DEPOT.lat, DEPOT.lon, addressCoords.lat, addressCoords.lon) * 1.3
    : null;
  const deliveryFee = estimatedDistanceKm != null ? deliveryFeeForDistance(estimatedDistanceKm, pricing) : pricing.deliveryBaseFee;
  const base = selectedAssets.reduce((s, a) => s + a.daily_rate * days * quantityFor(a.type), 0);
  const price = computePrice({ asset: { daily_rate: base }, days: 1, deliveryFee, waiver, waiverFee: pricing.waiverFee });

  // A type is only free if enough of it is left: 1 trailer, or the number of chairs asked for.
  const checks = selectedTypes.map((t) => {
    const r = availByType[t];
    if (!r) return null;
    return r.minFree < quantityFor(t) ? "unavailable" : r.status;
  });
  const status: AvailabilityVerdict | "checking" | null =
    checks.length === 0 ? null
    : checks.includes("unavailable") ? "unavailable"
    : checks.includes(null) ? "checking"
    : checks.includes("limited") ? "limited" : "available";
  const shortfalls = selectedTypes.filter((t) => { const r = availByType[t]; return r && r.minFree < quantityFor(t); });

  const payload = (): BookingInput => ({
    items: selectedAssets.map((a) => ({ assetType: a.type, assetId: a.id, quantity: quantityFor(a.type) })),
    start, end, deliveryTime, collectionTime, waiver, address,
    addressLat: addressCoords?.lat, addressLon: addressCoords?.lon,
    billingAddress: billingDifferent ? billingAddress : "",
    siteContact, eventType, customer: fullName,
    customerPhone, customerWhatsapp: whatsapp, customerEmail,
    paymentMethod,
  });

  // The server enforces the same three fields; checking here means the customer
  // finds out before submitting instead of after.
  const [attempted, setAttempted] = useState(false);
  const missing = [
    !address.trim() && { id: "address", label: "delivery address" },
    !fullName.trim() && { id: "full-name", label: "full name" },
    !customerPhone.trim() && { id: "phone", label: "contact number" },
  ].filter((m): m is { id: string; label: string } => !!m);

  const canSubmit = () => {
    setAttempted(true);
    if (selectedAssets.length === 0) { setError("Choose at least one item first."); return false; }
    if (missing.length > 0) {
      setError(`Please fill in your ${missing.map((m) => m.label).join(", ")}.`);
      document.getElementById(missing[0].id)?.focus();
      return false;
    }
    return true;
  };

  const run = async (work: () => Promise<void>) => {
    setSubmitting(true);
    setError(null);
    try { await work(); }
    catch { setError("Something went wrong on our side. Please try again."); }
    finally { setSubmitting(false); }
  };

  const onReview = () => {
    if (!canSubmit()) return;
    run(async () => {
      const res = await previewOrderAction(payload());
      if (res.ok) setPendingAction({ kind: "book", preview: res.preview });
      else setError(res.error);
    });
  };

  const onSave = () => {
    if (!canSubmit()) return;
    run(async () => {
      const res = await createQuoteAction(payload());
      if (res.ok) setResult({ kind: "quote", code: res.code, expires: res.expires_at });
      else setError(res.error);
    });
  };

  const onConvert = (code: string) =>
    run(async () => {
      const res = await previewQuoteAction(code);
      setResult(null);
      if (res.ok) setPendingAction({ kind: "convert", code, preview: res.preview });
      else setError(res.error);
    });

  const onAgree = (consentResult: ConsentResult) => {
    if (!pendingAction) return;
    const consent: ConsentInput = { ...consentResult, termsTitle, termsBody };
    run(async () => {
      const res = pendingAction.kind === "book"
        ? await createBookingAction({ ...payload(), consent })
        : await convertQuoteAction(pendingAction.code, consent, paymentMethod);
      if (!res.ok) { setError(res.error); return; }
      setPendingAction(null);
      setResult({
        kind: "booking", orderId: res.orderId, paymentReference: res.paymentReference, paymentMethod: res.paymentMethod,
        checkoutUrl: res.checkoutUrl ?? null, total: res.total,
      });
    });
  };

  const daysLabel = `${days} day${days > 1 ? "s" : ""}`;
  const reviewLabel = status === "unavailable" ? "Not available for these dates" : submitting ? "Checking..." : "Review and book";
  const reviewDisabled = submitting || status === "unavailable";

  const breakdown = (
    <div className="space-y-2.5 text-[15px]">
      <AnimatePresence initial={false}>
        {selectedAssets.map((a) => {
          const qty = quantityFor(a.type);
          return (
            <motion.div
              key={a.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }} className="overflow-hidden"
            >
              <Line label={`${a.name}${qty > 1 ? ` x${qty}` : ""}, ${daysLabel}`} value={ZAR(a.daily_rate * days * qty)} />
            </motion.div>
          );
        })}
      </AnimatePresence>
      <Line label={addressCoords ? "Delivery, setup and collection (estimate)" : "Delivery, from"} value={ZAR(price.delivery)} />
      {waiver && <Line label="Damage waiver" value={ZAR(price.waiver)} />}
    </div>
  );

  return (
    <div className="wrap pb-32 pt-14 md:pt-20 lg:pb-8">
      <h1 className="font-headline-lg text-title">Book your equipment.</h1>
      <p className="mt-3 text-xl text-on-surface-variant">Live availability. Full price before you commit.</p>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div className="space-y-16">
          <section aria-labelledby="s-items">
            <h2 id="s-items" className="text-2xl font-semibold tracking-tight">What do you need?</h2>
            <p className="mt-1 text-on-surface-variant">Choose as many as you like.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {types.map((t) => {
                const a = firstAssetOfType(t);
                if (!a) return null;
                const on = selectedTypes.includes(t);
                const perChair = isQuantityCapable(t);
                return (
                  <div
                    key={t}
                    className={`group relative overflow-hidden rounded-xl bg-surface-container-low ring-inset transition-shadow duration-200 ${on ? "ring-2 ring-on-surface" : "ring-0 hover:ring-1 hover:ring-outline"}`}
                  >
                    <button type="button" aria-pressed={on} onClick={() => toggleType(t)} className="block w-full rounded-xl text-left">
                      <ProductImage asset={a} className="h-44" inset="p-5" />
                      <span className="block p-5">
                        <span className="block text-lg font-semibold tracking-tight">{a.name}</span>
                        <span className="mt-1 block text-[15px] leading-snug text-on-surface-variant">{a.description}</span>
                        <span className="mt-3 block text-[15px] tabular-nums">{ZAR(a.daily_rate)} per {perChair ? "chair, per day" : "day"}</span>
                      </span>
                      <span aria-hidden className={`absolute right-3.5 top-3.5 grid h-7 w-7 place-items-center rounded-full transition-colors ${on ? "bg-primary text-white" : "bg-white/90 ring-1 ring-black/10"}`}>
                        {on && <Check className="h-4 w-4" strokeWidth={2.5} />}
                      </span>
                    </button>
                    {perChair && on && (
                      <div className="flex items-center justify-between gap-3 px-5 pb-5">
                        <label htmlFor={`qty-${t}`} className="text-[15px] font-medium">How many?</label>
                        <div className="flex items-center rounded-full bg-white ring-1 ring-outline">
                          <button type="button" aria-label="Fewer" onClick={() => setQuantity(t, quantityFor(t) - 1)} className="grid h-11 w-11 place-items-center"><Minus aria-hidden className="h-4 w-4" /></button>
                          <input
                            id={`qty-${t}`} type="number" inputMode="numeric" min={1} max={a.quantity_available} value={quantityFor(t)}
                            onChange={(e) => setQuantity(t, Number(e.target.value))} onFocus={(e) => e.currentTarget.select()}
                            className="w-14 bg-transparent text-center text-base tabular-nums [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button type="button" aria-label="More" onClick={() => setQuantity(t, quantityFor(t) + 1)} className="grid h-11 w-11 place-items-center"><Plus aria-hidden className="h-4 w-4" /></button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="s-dates">
            <h2 id="s-dates" className="text-2xl font-semibold tracking-tight">When?</h2>
            <p className="mt-1 text-on-surface-variant">Charged per day from delivery to collection. That is {daysLabel}.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <DatePicker
                label="Delivery date" value={start} minDate={minDate}
                onChange={(v) => { setStart(v); if (v > end) setEnd(v); }}
                calendarByDate={calendarByDate} onVisibleMonthChange={ensureCalendarMonth}
              />
              <DatePicker
                label="Collection date" value={end} minDate={start} onChange={setEnd}
                calendarByDate={calendarByDate} onVisibleMonthChange={ensureCalendarMonth}
              />
              <Field id="delivery-time" label="Preferred delivery time">
                <input id="delivery-time" type="time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} className="input" />
              </Field>
              <Field id="collection-time" label="Preferred collection time">
                <input id="collection-time" type="time" value={collectionTime} onChange={(e) => setCollectionTime(e.target.value)} className="input" />
              </Field>
            </div>
          </section>

          <section aria-labelledby="s-where">
            <h2 id="s-where" className="text-2xl font-semibold tracking-tight">Where?</h2>
            <div className="mt-6 space-y-5">
              <Field id="address" label="Delivery address" required>
                <AddressAutocomplete
                  id="address" value={address}
                  onChange={(text) => { setAddress(text); setAddressCoords(null); }}
                  onSelect={(s) => { setAddress(s.formatted); setAddressCoords({ lat: s.lat, lon: s.lon }); }}
                  placeholder="Start typing your street address"
                  invalid={attempted && !address.trim()}
                />
                <p className="mt-2 text-sm text-on-surface-variant">
                  {addressCoords ? `Estimated delivery, setup and collection: ${ZAR(deliveryFee)}.` : "Pick your address from the list so we can price delivery by distance."}
                </p>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="event-type" label="Type of event">
                  <select id="event-type" value={eventType} onChange={(e) => setEventType(e.target.value)} className="input">
                    <option value="">Choose one</option>
                    {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field id="site-contact" label="Contact person on site">
                  <input id="site-contact" value={siteContact} onChange={(e) => setSiteContact(e.target.value)} placeholder="Name and number" className="input" />
                </Field>
              </div>
            </div>
          </section>

          <section aria-labelledby="s-you">
            <h2 id="s-you" className="text-2xl font-semibold tracking-tight">Your details</h2>
            <div className="mt-6 space-y-5">
              <Field id="full-name" label="Full name" required>
                <input id="full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={attempted && !fullName.trim()} className={`input ${attempted && !fullName.trim() ? "input-invalid" : ""}`} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="phone" label="Contact number" required>
                  <input id="phone" type="tel" autoComplete="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} aria-invalid={attempted && !customerPhone.trim()} className={`input ${attempted && !customerPhone.trim() ? "input-invalid" : ""}`} />
                  <Tick checked={whatsapp} onChange={setWhatsapp}>This number has WhatsApp</Tick>
                </Field>
                <Field id="email" label="Email">
                  <input id="email" type="email" autoComplete="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="input" />
                  <p className="mt-2 text-sm text-on-surface-variant">For your confirmation and invoice.</p>
                </Field>
              </div>
              <Tick checked={billingDifferent} onChange={setBillingDifferent}>My billing address is different</Tick>
              {billingDifferent && (
                <Field id="billing" label="Billing address">
                  <input id="billing" value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} className="input" />
                </Field>
              )}
              <p className="text-sm leading-relaxed text-on-surface-variant">
                We use these details to quote, deliver and invoice your hire. <a href="/legal/privacy" className="underline underline-offset-4">How we handle your information</a>
              </p>
            </div>
          </section>

          <section aria-labelledby="s-extras">
            <h2 id="s-extras" className="text-2xl font-semibold tracking-tight">Optional extra</h2>
            <div className="mt-6 flex items-start justify-between gap-6 rounded-xl bg-surface-container-low p-5">
              <label htmlFor="waiver" className="cursor-pointer">
                <span className="block font-semibold">Damage waiver, {ZAR(pricing.waiverFee)}</span>
                <span className="mt-1 block text-[15px] leading-snug text-on-surface-variant">
                  You will not pay for accidental damage on site. It does not cover theft, loss or misuse. <a href="/legal/terms#7-optional-damage-waiver" target="_blank" rel="noreferrer" className="underline underline-offset-4">What it covers</a>
                </span>
              </label>
              <Switch.Root id="waiver" checked={waiver} onCheckedChange={setWaiver} className="relative h-8 w-[52px] shrink-0 rounded-full bg-[#c7c7cc] transition-colors data-[state=checked]:bg-tertiary">
                <Switch.Thumb className="block h-7 w-7 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
              </Switch.Root>
            </div>
          </section>

          {paymentMethods.length > 1 && (
            <section aria-labelledby="s-pay">
              <h2 id="s-pay" className="text-2xl font-semibold tracking-tight">How would you like to pay?</h2>
              <div role="radiogroup" aria-labelledby="s-pay" className="mt-6 grid gap-3 sm:grid-cols-3">
                {paymentMethods.map((m) => (
                  <label key={m.id} className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-lg px-4 ring-inset transition-shadow has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${paymentMethod === m.id ? "ring-2 ring-on-surface" : "ring-1 ring-outline"}`}>
                    <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="h-4 w-4 accent-black" />
                    <span className="font-medium">{m.id === "eft" ? "Bank transfer" : m.label}</span>
                  </label>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl bg-surface-container-low p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight">Your hire</h2>
              <AvailBadge status={status} />
            </div>
            {selectedAssets.length === 0 ? (
              <p className="mt-4 text-[15px] leading-relaxed text-on-surface-variant">Choose your equipment and the price appears here.</p>
            ) : (
              <>
                <p className="mt-1 text-[15px] text-on-surface-variant">{prettyDate(start)} to {prettyDate(end)}</p>
                <div className="mt-5">{breakdown}</div>
                <div className="mt-4 flex items-baseline justify-between border-t border-outline pt-4">
                  <span className="font-semibold">{addressCoords ? "Estimated total" : "Total from"}</span>
                  <span className="text-3xl font-semibold tabular-nums tracking-tight">{ZAR(price.total)}</span>
                </div>
                {shortfalls.length > 0 && (
                  <p className="mt-4 text-sm text-error">
                    {shortfalls.map((t) => {
                      const left = availByType[t]?.minFree ?? 0;
                      const name = firstAssetOfType(t)?.name ?? t;
                      return left > 0 ? `Only ${left} ${name.toLowerCase()} left on some of these dates.` : `${name} is booked on some of these dates.`;
                    }).join(" ")}
                  </p>
                )}
              </>
            )}
            {error && !pendingAction && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-error"><Icon name="error" className="mt-0.5 text-base" />{error}</p>}
            <div className="mt-6 space-y-2.5">
              <button type="button" onClick={onReview} disabled={reviewDisabled} className="btn-primary hidden w-full lg:inline-flex">{reviewLabel}</button>
              <button type="button" onClick={onSave} disabled={submitting} className="btn w-full bg-white text-on-surface ring-1 ring-inset ring-outline hover:ring-on-surface">Save as a quote</button>
            </div>
            <p className="mt-4 text-center text-[13px] text-on-surface-variant">You will see the exact total before you agree.</p>
          </div>
          {(phone || email) && (
            <p className="mt-5 px-6 text-[15px] leading-relaxed text-on-surface-variant">
              Need a hand? {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="text-on-surface underline underline-offset-4">Call {phone}</a>}
              {phone && email && " or "}
              {email && <a href={`mailto:${email}`} className="text-on-surface underline underline-offset-4">email us</a>}.
            </p>
          )}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.08] bg-white/90 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
        {error && !pendingAction && <p className="mb-2 text-sm text-error">{error}</p>}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-on-surface-variant">{selectedAssets.length === 0 ? "Nothing chosen yet" : addressCoords ? "Estimated total" : "Total from"}</p>
            {selectedAssets.length > 0 && <p className="text-xl font-semibold tabular-nums tracking-tight">{ZAR(price.total)}</p>}
          </div>
          <button type="button" onClick={onReview} disabled={reviewDisabled} className="btn-primary">{status === "unavailable" ? "Not available" : reviewLabel}</button>
        </div>
      </div>

      {pendingAction && (
        <ReviewDialog
          preview={pendingAction.preview} termsBody={termsBody} busy={submitting} error={error}
          facts={[
            { label: "Delivery", value: `${prettyDate(start)}, ${deliveryTime}` },
            { label: "Collection", value: `${prettyDate(end)}, ${collectionTime}` },
            { label: "Address", value: address },
            { label: "Name", value: fullName },
            { label: "Contact", value: [customerPhone, customerEmail].filter(Boolean).join(", ") },
            { label: "Payment", value: paymentMethod === "eft" ? "Bank transfer" : paymentMethods.find((m) => m.id === paymentMethod)?.label ?? "" },
          ]}
          onAgree={onAgree} onCancel={() => { setPendingAction(null); setError(null); }}
        />
      )}
      {result && <ResultDialog result={result} bank={bank} busy={submitting} onConvert={onConvert} onClose={() => setResult(null)} />}
    </div>
  );
}

function Field({ id, label, required, children }: { id: string; label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-medium">
        {label}{required ? <span className="text-error" aria-hidden> *</span> : <span className="font-normal text-on-surface-variant"> (optional)</span>}
      </label>
      {children}
    </div>
  );
}

function Tick({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-black" />
      {children}
    </label>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-on-surface-variant">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

const BADGE = {
  checking: ["text-on-surface-variant", "Checking"],
  available: ["text-tertiary", "Available"],
  limited: ["text-secondary", "Limited"],
  unavailable: ["text-error", "Not available"],
} as const;

function AvailBadge({ status }: { status: keyof typeof BADGE | null }) {
  if (!status) return null;
  const [cls, label] = BADGE[status];
  return (
    <span role="status" className={`inline-flex items-center gap-1.5 text-sm font-medium ${cls}`}>
      <span aria-hidden className="h-2 w-2 rounded-full bg-current" />{label}
    </span>
  );
}

function ResultDialog({ result, bank, busy, onConvert, onClose }: {
  result: Result; bank: BankDetails; busy: boolean; onConvert: (code: string) => void; onClose: () => void;
}) {
  const quote = result.kind === "quote";
  return (
    <Dialog.Root open onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <Dialog.Content className="anim-sheet pointer-events-auto max-h-[94dvh] w-full max-w-[500px] space-y-5 overflow-y-auto rounded-t-2xl bg-white p-7 shadow-tile focus:outline-none sm:rounded-2xl sm:p-8">
            <Icon name={quote ? "receipt_long" : "check_circle"} className="text-4xl text-tertiary" />
            <div>
              <Dialog.Title className="text-2xl font-semibold tracking-tight">{quote ? "Your quote is saved" : "Your dates are held"}</Dialog.Title>
              <Dialog.Description className="mt-1.5 text-on-surface-variant">
                {quote ? `Valid until ${prettyDate(result.expires)}. A quote does not hold your dates.` : `Pay ${ZAR(result.total)} to confirm your booking.`}
              </Dialog.Description>
            </div>
            <div>
              <p className="text-sm text-on-surface-variant">{quote ? "Quote reference" : "Booking reference"}</p>
              <p className="mt-0.5 select-all text-2xl font-semibold tabular-nums tracking-tight">{quote ? result.code : result.paymentReference}</p>
            </div>
            {!quote && <PayPanel reference={result.paymentReference} amount={result.total} method={result.paymentMethod} checkoutUrl={result.checkoutUrl} bank={bank} />}
            <div className="flex flex-col gap-2.5">
              {quote && <button type="button" disabled={busy} onClick={() => onConvert(result.code)} className="btn-primary w-full">{busy ? "Checking..." : "Book this now"}</button>}
              {quote && <a href={`/quote/${result.code}`} className="btn-secondary w-full">Open my quote</a>}
              {!quote && !result.checkoutUrl && <a href={`/pay/${result.orderId}`} className="btn-primary w-full">Open and save payment page</a>}
              <button type="button" onClick={onClose} className={quote ? "btn w-full text-on-surface-variant hover:text-on-surface" : "btn-secondary w-full"}>Done</button>
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
