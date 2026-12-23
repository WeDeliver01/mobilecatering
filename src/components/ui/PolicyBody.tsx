// Renders the plain-text document format described in src/lib/policies.ts.
export const headingId = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PolicyBody({ body, compact = false }: { body: string; compact?: boolean }) {
  const lines = body.split("\n");
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    out.push(
      <ul key={`ul-${out.length}`} className="list-disc space-y-1.5 pl-5 marker:text-outline">
        {bullets.map((b, i) => <li key={i} className="pl-1">{b}</li>)}
      </ul>
    );
    bullets = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("- ")) { bullets.push(line.slice(2)); continue; }
    flush();
    if (!line) continue;
    if (line.startsWith("## ")) {
      const h = line.slice(3);
      out.push(
        <h2
          key={out.length} id={compact ? undefined : headingId(h)}
          className={`font-headline-md font-semibold tracking-tight text-on-surface ${compact ? "pt-3 text-base" : "scroll-mt-24 pt-8 text-2xl"}`}
        >
          {h}
        </h2>
      );
    } else if (line.startsWith("! ")) {
      out.push(
        <p key={out.length} className="rounded-lg border-l-4 border-signal bg-[#fff8ea] px-4 py-3 font-medium text-on-surface">
          {line.slice(2)}
        </p>
      );
    } else {
      out.push(<p key={out.length}>{line}</p>);
    }
  }
  flush();
  return (
    <div className={`text-[#424245] ${compact ? "space-y-3 text-sm leading-relaxed" : "space-y-4 text-[17px] leading-[1.65]"}`}>
      {out}
    </div>
  );
}
