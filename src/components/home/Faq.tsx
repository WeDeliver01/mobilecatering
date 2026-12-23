"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

export function Faq({ items }: { items: { q: string; a: string; href?: string; link?: string }[] }) {
  return (
    <Accordion.Root type="single" collapsible className="divide-y divide-outline-variant border-y border-outline-variant">
      {items.map((it) => (
        <Accordion.Item key={it.q} value={it.q}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium tracking-tight md:text-xl">
              {it.q}
              <Plus aria-hidden className="h-5 w-5 shrink-0 text-on-surface-variant transition-transform duration-300 group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="anim-accordion overflow-hidden">
            <p className="max-w-[60ch] pb-7 text-[17px] leading-relaxed text-on-surface-variant">
              {it.a}{" "}
              {it.href && <a href={it.href} className="font-medium text-on-surface underline underline-offset-4">{it.link}</a>}
            </p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
