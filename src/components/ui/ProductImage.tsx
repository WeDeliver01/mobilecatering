"use client";

import { useCallback, useState } from "react";
import type { Asset } from "@/lib/types";
import { ASSET_TYPE_META } from "@/lib/assetTypes";
import { Icon } from "./Icon";

// Staff upload both studio shots on white and photos taken in the yard. Studio shots
// float on the tile, trimmed of their white margin so they are not tiny; real photos
// fill it. White corners tell them apart.
function studioCutout(img: HTMLImageElement): string | null {
  try {
    const scale = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const white = (x: number, y: number) => { const i = (y * w + x) * 4; return px[i] > 240 && px[i + 1] > 240 && px[i + 2] > 240; };
    if (![[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]].every(([x, y]) => white(x, y))) return null;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (!white(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    if (x1 <= x0 || y1 <= y0) return null;
    const out = document.createElement("canvas");
    out.width = x1 - x0 + 2; out.height = y1 - y0 + 2;
    out.getContext("2d")?.drawImage(c, -x0, -y0);
    return out.toDataURL("image/webp", 0.9);
  } catch {
    return null;
  }
}

export function ProductImage({ asset, className = "", inset = "p-6" }: { asset: Asset; className?: string; inset?: string }) {
  // undefined until the photo has been looked at; null means a real photo.
  const [cutout, setCutout] = useState<string | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const check = (img: HTMLImageElement) => setCutout((c) => (c === undefined ? studioCutout(img) : c));
  // A cached or broken image can settle before React attaches onLoad/onError.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    if (img.naturalWidth) check(img);
    else setFailed(true);
  }, []);

  if (!asset.image_url || failed) {
    return (
      <div className={`grid place-items-center text-[#b0b0b5] ${className}`}>
        <Icon name={ASSET_TYPE_META[asset.type].icon} className="text-7xl [&]:stroke-[1.1]" />
      </div>
    );
  }
  return (
    <div className={`overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref} data-reveal src={cutout || asset.image_url} alt={asset.name} loading="lazy"
        onLoad={(e) => check(e.currentTarget)} onError={() => setFailed(true)}
        className={`h-full w-full transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03] ${cutout === undefined ? "opacity-0" : ""} ${cutout ? `product-shot object-contain ${inset}` : "object-cover"}`}
      />
    </div>
  );
}
