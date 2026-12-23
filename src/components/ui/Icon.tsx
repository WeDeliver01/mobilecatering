import {
  AlertCircle, Armchair, ArrowLeft, CalendarDays, Check, CheckCircle2, ChevronLeft, ChevronRight, Phone, Plus,
  ReceiptText, Refrigerator, Search, SearchX, Soup, Tent, Toilet, Utensils, X, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  ac_unit: Refrigerator, wc: Toilet, soup_kitchen: Soup, kitchen: Utensils, festival: Tent, chair: Armchair,
  add: Plus, arrow_back: ArrowLeft, calendar_month: CalendarDays, call: Phone, check: Check,
  check_circle: CheckCircle2, chevron_left: ChevronLeft, chevron_right: ChevronRight, close: X,
  error: AlertCircle, receipt_long: ReceiptText, search: Search, search_off: SearchX,
};

export function Icon({ name, className = "" }: { name: string; className?: string; fill?: boolean }) {
  const Glyph = ICONS[name] ?? AlertCircle;
  return <Glyph aria-hidden="true" size="1em" strokeWidth={1.75} className={`inline-block shrink-0 ${className}`} />;
}
