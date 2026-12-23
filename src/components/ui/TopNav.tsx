"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/#equipment", label: "Equipment" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/#questions", label: "Questions" },
];

export function TopNav({ brandName, phone }: { brandName: string; phone: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Main" className="wrap flex h-14 items-center justify-between gap-6">
        <Link href="/" className="font-headline-md text-[17px] font-semibold tracking-tight">{brandName}</Link>
        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}
              className={`text-sm transition-colors hover:text-on-surface ${path === l.href ? "text-on-surface" : "text-on-surface-variant"}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Link href="/book" className="inline-flex h-9 items-center rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-black">
            Book
          </Link>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger aria-label="Open menu" className="-mr-2.5 grid h-11 w-11 place-items-center md:hidden">
              <Menu aria-hidden className="h-5 w-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content aria-describedby={undefined} className="anim-overlay fixed inset-0 z-50 flex flex-col bg-white px-5">
                <div className="flex h-14 items-center justify-between">
                  <Dialog.Title className="font-headline-md text-[17px] font-semibold tracking-tight">{brandName}</Dialog.Title>
                  <Dialog.Close aria-label="Close menu" className="-mr-2.5 grid h-11 w-11 place-items-center">
                    <X aria-hidden className="h-5 w-5" />
                  </Dialog.Close>
                </div>
                <div className="mt-6 flex flex-col">
                  {LINKS.map((l) => (
                    <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 font-headline-lg text-3xl font-semibold tracking-tight">
                      {l.label}
                    </Link>
                  ))}
                </div>
                {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="mt-auto py-8 text-on-surface-variant">Call {phone}</a>}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </nav>
    </header>
  );
}
