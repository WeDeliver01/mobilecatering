"use client";

import { useEffect, useRef, useState } from "react";
import type { AddressSuggestion } from "@/app/api/geocode/autocomplete/route";

// Debounced well past normal typing speed, plus a session-local cache, so
// retyping or backspacing to a prefix already looked up costs zero extra
// requests. Geoapify's free tier is billed per call, not per booking.
const DEBOUNCE_MS = 450;

export function AddressAutocomplete({
  id, value, onChange, onSelect, placeholder, invalid,
}: {
  id: string;
  value: string;
  onChange: (text: string) => void;
  onSelect: (suggestion: AddressSuggestion) => void;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const cacheRef = useRef<Map<string, AddressSuggestion[]>>(new Map());
  const skipNextRef = useRef(false);

  useEffect(() => {
    if (skipNextRef.current) { skipNextRef.current = false; return; }

    const key = value.trim().toLowerCase();
    if (key.length < 4) { setSuggestions([]); return; }

    const cached = cacheRef.current.get(key);
    if (cached) { setSuggestions(cached); setOpen(cached.length > 0); return; }

    let cancel = false;
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/geocode/autocomplete?text=${encodeURIComponent(value)}`, { cache: "no-store" });
        const data = (await r.json()) as { suggestions: AddressSuggestion[] };
        if (cancel) return;
        cacheRef.current.set(key, data.suggestions);
        setSuggestions(data.suggestions);
        setOpen(data.suggestions.length > 0);
      } catch {
        if (!cancel) setSuggestions([]);
      }
    }, DEBOUNCE_MS);
    return () => { cancel = true; clearTimeout(id); };
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const select = (s: AddressSuggestion) => {
    skipNextRef.current = true; // the formatted text about to land in `value` is already known, no need to re-query it
    onSelect(s);
    setOpen(false);
  };

  return (
    <div className="relative" ref={boxRef}>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
aria-invalid={invalid}
        className={`input ${invalid ? "input-invalid" : ""}`}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl bg-white py-1 shadow-tile ring-1 ring-black/5">
          {suggestions.map((s) => (
            <li key={`${s.lat},${s.lon}`}>
              <button
                type="button"
                onClick={() => select(s)}
                className="w-full text-left px-4 py-3 text-[15px] hover:bg-surface-container-low transition-colors"
              >
                {s.formatted}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
