"use client";

import { useEffect, useId, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { iso, parse, prettyDate } from "@/lib/dates";
import { Icon } from "@/components/ui/Icon";

export interface CalendarDayInfo {
  fullyBooked: boolean;
  limited: boolean;
}

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function DatePicker({
  label, value, onChange, minDate, calendarByDate, onVisibleMonthChange,
}: {
  label: string;
  value: string; // "YYYY-MM-DD"
  onChange: (v: string) => void;
  minDate: string;
  calendarByDate: Record<string, CalendarDayInfo>;
  onVisibleMonthChange: (monthStart: string, monthEnd: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const anchor = parse(value || minDate);
  const [viewMonth, setViewMonth] = useState(() => new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  const id = useId();

  useEffect(() => {
    const monthStart = iso(viewMonth);
    const monthEnd = iso(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0));
    onVisibleMonthChange(monthStart, monthEnd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMonth.getFullYear(), viewMonth.getMonth()]);

  const firstOfMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1)),
  ];

  const minMonthStart = (() => { const m = parse(minDate); return new Date(m.getFullYear(), m.getMonth(), 1); })();
  const canGoPrev = firstOfMonth.getTime() > minMonthStart.getTime();

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-medium">{label}</label>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger id={id} className="input flex items-center justify-between text-left">
          {prettyDate(value)}
          <Icon name="calendar_month" className="text-xl text-on-surface-variant" />
        </Popover.Trigger>
        <Popover.Portal>
        <Popover.Content align="start" sideOffset={8} collisionPadding={16} className="anim-sheet z-40 w-[340px] max-w-[calc(100vw-32px)] rounded-xl bg-white p-5 shadow-tile ring-1 ring-black/5 focus:outline-none">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button" disabled={!canGoPrev}
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
              className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-surface-container-low disabled:opacity-30 disabled:hover:bg-transparent"
              aria-label="Previous month"
            >
              <Icon name="chevron_left" />
            </button>
            <span className="font-semibold tracking-tight">
              {viewMonth.toLocaleDateString("en-ZA", { month: "long", year: "numeric" })}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
              className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-surface-container-low"
              aria-label="Next month"
            >
              <Icon name="chevron_right" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-xs text-on-surface-variant text-center mb-1">
            {WEEKDAY_LABELS.map((d, i) => <span key={i}>{d}</span>)}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={`empty-${i}`} />;
              const dateStr = iso(d);
              const info = calendarByDate[dateStr];
              const disabled = dateStr < minDate || !!info?.fullyBooked;
              const selected = dateStr === value;
              return (
                <button
                  key={dateStr} type="button" disabled={disabled}
                  onClick={() => { onChange(dateStr); setOpen(false); }}
                  aria-pressed={selected}
                  title={disabled && info?.fullyBooked ? "Fully booked" : undefined}
                  className={`flex aspect-square w-full items-center justify-center rounded-full text-[15px] tabular-nums transition-colors ${
                    selected
                      ? "bg-primary text-on-primary font-semibold"
                      : disabled
                      ? info?.fullyBooked && dateStr >= minDate ? "text-on-surface-variant/50 line-through cursor-not-allowed" : "text-on-surface-variant/40 cursor-not-allowed"
                      : info?.limited
                      ? "text-secondary font-semibold hover:bg-surface-container-low"
                      : "text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-[13px] text-on-surface-variant">
            <span className="line-through">Crossed out</span> days are booked. <span className="font-semibold text-secondary">Amber</span> days have limited stock.
          </p>
        </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
