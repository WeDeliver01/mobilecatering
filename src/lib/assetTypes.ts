import type { Asset, AssetType } from "./types";

// Single source of truth for every hireable item type: label, icon, default
// pricing/category code for new assets, and whether it's sold by quantity
// (chairs) rather than as one unit per booking (everything else).
export const ASSET_TYPES: AssetType[] = [
  "fridge", "toilet", "food_warmer", "mobile_kitchen", "marquee_tent", "chairs",
];

export interface AssetTypeMeta {
  label: string;
  blurb: string; // customer-facing description used until an admin writes their own
  icon: string;
  categoryPrefix: string;
  defaultRate: number; // whole Rand per day (per chair, for quantity-capable types)
  defaultQuantityAvailable: number;
  quantityCapable: boolean;
}

export const ASSET_TYPE_META: Record<AssetType, AssetTypeMeta> = {
  fridge: {
    blurb: "Towable cold storage that keeps food and drinks chilled from setup to last round.",
    label: "Mobile Fridge", icon: "ac_unit", categoryPrefix: "CAT-FR",
    defaultRate: 1250, defaultQuantityAvailable: 1, quantityCapable: false,
  },
  toilet: {
    blurb: "Separate men's and women's cubicles on one trailer, with steps and handrails.",
    label: "Double Toilet", icon: "wc", categoryPrefix: "CAT-TL",
    defaultRate: 950, defaultQuantityAvailable: 1, quantityCapable: false,
  },
  food_warmer: {
    blurb: "Holds cooked food hot and ready to serve, right next to your service point.",
    label: "Mobile Food Warmer", icon: "soup_kitchen", categoryPrefix: "CAT-FW",
    defaultRate: 600, defaultQuantityAvailable: 1, quantityCapable: false,
  },
  mobile_kitchen: {
    blurb: "A walk-in kitchen trailer with a serving hatch, so you can prep and serve on site.",
    label: "Mobile Kitchen", icon: "kitchen", categoryPrefix: "CAT-MK",
    defaultRate: 1800, defaultQuantityAvailable: 1, quantityCapable: false,
  },
  marquee_tent: {
    blurb: "Weatherproof cover with walls and windows for guests, dining or service.",
    label: "Marquee Tent (10m x 5m)", icon: "festival", categoryPrefix: "CAT-MQ",
    defaultRate: 2500, defaultQuantityAvailable: 1, quantityCapable: false,
  },
  // Priced and booked per chair, not per set - see quantityCapable below.
  chairs: {
    blurb: "Sturdy stacking chairs. Order exactly as many as you have guests.",
    label: "Chairs", icon: "chair", categoryPrefix: "CAT-CH",
    defaultRate: 15, defaultQuantityAvailable: 200, quantityCapable: true,
  },
};

export function assetTypeLabel(type: AssetType): string {
  return ASSET_TYPE_META[type]?.label ?? type;
}

export function isQuantityCapable(type: AssetType): boolean {
  return ASSET_TYPE_META[type]?.quantityCapable ?? false;
}

// Units added from Admin used to be created with stand-in text that customers could see.
export function displayAsset(a: Asset): Asset {
  const label = ASSET_TYPE_META[a.type]?.label;
  return {
    ...a,
    name: a.name.startsWith("New ") && label?.startsWith(a.name.slice(4)) ? a.name.slice(4) : a.name,
    description: a.description === "Newly added unit. Edit details." ? ASSET_TYPE_META[a.type].blurb : a.description,
  };
}
