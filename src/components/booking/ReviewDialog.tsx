"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ConsentMethod } from "@/lib/types";
import type { OrderPreview } from "@/app/actions";
import { ZAR } from "@/lib/format";
import { PolicyBody } from "@/components/ui/PolicyBody";
import { Icon } from "@/components/ui/Icon";

export interface ConsentResult {
  method: ConsentMethod;
  signatureDataUrl?: string;
}

// Last stop before a booking exists: the full price, the details, the terms, and a way back.
export function ReviewDialog({
  preview, facts, termsBody, onAgree, onCancel, busy, error,
}: {
  preview: OrderPreview;
  facts: { label: string; value: string }[];
  termsBody: string;
  onAgree: (consent: ConsentResult) => void;
  onCancel: () => void;
  busy: boolean;
  error: string | null;
}) {
  const [mode, setMode] = useState<ConsentMethod>("checkbox");
  const [checked, setChecked] = useState(false);
  const [signed, setSigned] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const clearSignature = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#1d1d1f";
    ctx.lineWidth = 4;
    ctx.lineCap = ctx.lineJoin = "round";
    setSigned(false);
  };
  useEffect(() => { if (mode === "signature") clearSignature(); }, [mode]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * e.currentTarget.width, ((e.clientY - r.top) / r.height) * e.currentTarget.height] as const;
  };

  const ready = mode === "checkbox" ? checked : signed;
  const agree = () =>
    onAgree(mode === "signature" ? { method: "signature", signatureDataUrl: canvasRef.current?.toDataURL("image/png") } : { method: "checkbox" });

  return (
    <Dialog.Root open onOpenChange={(o) => { if (!o && !busy) onCancel(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <Dialog.Content className="anim-sheet pointer-events-auto flex max-h-[94dvh] w-full max-w-[620px] flex-col rounded-t-2xl bg-white shadow-tile focus:outline-none sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6 sm:px-8">
              <div>
                <Dialog.Title className="text-2xl font-semibold tracking-tight">Review your booking</Dialog.Title>
                <Dialog.Description className="mt-1 text-[15px] text-on-surface-variant">Check everything. Nothing is booked until you agree below.</Dialog.Description>
              </div>
              <Dialog.Close disabled={busy} aria-label="Go back and edit" className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface-container-low">
                <X aria-hidden className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6 sm:px-8">
              <div className="space-y-2.5">
                {preview.lines.map((l) => (
                  <div key={l.label} className="flex justify-between gap-6 text-[15px]">
                    <span className="text-on-surface-variant">{l.label}</span><span className="tabular-nums">{ZAR(l.amount)}</span>
                  </div>
                ))}
                <div className="flex items-baseline justify-between border-t border-outline-variant pt-3">
                  <span className="text-lg font-semibold">Total to pay</span>
                  <span className="text-2xl font-semibold tabular-nums tracking-tight">{ZAR(preview.total)}</span>
                </div>
              </div>

              <dl className="grid grid-cols-[110px_1fr] gap-x-4 gap-y-2 rounded-xl bg-surface-container-low p-5 text-[15px]">
                {facts.filter((f) => f.value).map((f) => (
                  <div key={f.label} className="contents"><dt className="text-on-surface-variant">{f.label}</dt><dd className="break-words">{f.value}</dd></div>
                ))}
              </dl>

              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-semibold">Terms of hire</h3>
                  <a href="/legal/terms" target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">Open in a new tab</a>
                </div>
                <p className="mt-1 text-sm text-on-surface-variant">Highlighted clauses affect your responsibility and our liability. Please read those carefully.</p>
                <div tabIndex={0} role="region" aria-label="Terms of hire" className="mt-3 h-60 overflow-y-auto rounded-xl border border-outline p-5">
                  <PolicyBody body={termsBody} compact />
                </div>
              </div>

              {mode === "checkbox" ? (
                <label className="flex cursor-pointer items-start gap-3 text-[15px]">
                  <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
                  I have read and agree to the terms of hire and cancellation policy, including the highlighted clauses.
                </label>
              ) : (
                <div>
                  <p className="mb-2 text-[15px]">Sign to agree to the terms of hire and cancellation policy, including the highlighted clauses.</p>
                  <canvas
                    ref={canvasRef} width={1100} height={320} aria-label="Signature area"
                    className="h-36 w-full touch-none rounded-xl border border-outline"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drawing.current = true;
                      const ctx = e.currentTarget.getContext("2d");
                      ctx?.beginPath();
                      ctx?.moveTo(...point(e));
                    }}
                    onPointerMove={(e) => {
                      if (!drawing.current) return;
                      const ctx = e.currentTarget.getContext("2d");
                      ctx?.lineTo(...point(e));
                      ctx?.stroke();
                      setSigned(true);
                    }}
                    onPointerUp={() => { drawing.current = false; }}
                    onPointerCancel={() => { drawing.current = false; }}
                  />
                </div>
              )}
              <div className="flex gap-6 text-sm">
                <button type="button" className="underline underline-offset-4" onClick={() => setMode(mode === "checkbox" ? "signature" : "checkbox")}>
                  {mode === "checkbox" ? "Sign on screen instead" : "Tick a box instead"}
                </button>
                {mode === "signature" && signed && <button type="button" className="underline underline-offset-4" onClick={clearSignature}>Clear signature</button>}
              </div>
              <p className="text-[13px] leading-relaxed text-on-surface-variant">
                We keep your name, email, these terms and the time you agreed as a record of the booking. See our{" "}
                <a href="/legal/privacy" target="_blank" rel="noreferrer" className="underline underline-offset-2">privacy policy</a>.
              </p>
            </div>

            <div className="border-t border-outline-variant px-6 py-4 sm:px-8">
              {error && <p role="alert" className="mb-3 flex items-start gap-2 text-sm text-error"><Icon name="error" className="mt-0.5 text-base" />{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={onCancel} disabled={busy} className="btn-secondary">Edit</button>
                <button type="button" onClick={agree} disabled={!ready || busy} className="btn-primary flex-1">
                  {busy ? "Booking..." : `Agree and book for ${ZAR(preview.total)}`}
                </button>
              </div>
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
