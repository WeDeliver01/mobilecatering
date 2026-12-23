"use client";
import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="no-print inline-flex items-center gap-1.5 font-medium text-on-surface hover:underline">
      <Printer aria-hidden className="h-4 w-4" /> {label}
    </button>
  );
}
