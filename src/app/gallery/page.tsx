import type { Metadata } from "next";
import { getAssets, getGalleryImages } from "@/db/repo";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const [uploaded, assets] = await Promise.all([getGalleryImages(), getAssets()]);
  // Until event photos are added, show the equipment itself rather than an empty page.
  const images = uploaded.length
    ? uploaded
    : assets.filter((a) => a.active && a.image_url).map((a) => ({ id: a.id, url: a.image_url as string, caption: a.name }));
  return (
    <div className="wrap pt-16 md:pt-24">
      <h1 className="font-display-lg text-display-lg">Gallery</h1>
      <div className="mt-12 columns-1 gap-5 sm:columns-2 md:mt-16">
        {images.map((img) => (
          <figure key={img.id} className="mb-5 break-inside-avoid overflow-hidden rounded-2xl bg-surface-container-low">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.caption || "Our equipment at an event"} loading="lazy" className="product-shot block w-full" />
            {img.caption && <figcaption className="px-6 py-4 text-[15px] text-on-surface-variant">{img.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </div>
  );
}
