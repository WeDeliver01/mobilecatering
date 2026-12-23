import type { Config } from "tailwindcss";

// One cool neutral scale, plus "signal": the amber contour tape on the trailers,
// used sparingly as the only brand accent. Amber/green/red text is for status only.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#ffffff",
        "on-background": "#1d1d1f",
        surface: "#ffffff",
        "on-surface": "#1d1d1f",
        "surface-variant": "#f2f3f5",
        "on-surface-variant": "#6e6e73",
        "surface-bright": "#ffffff",
        "surface-dim": "#f2f3f5",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f5f5f7",
        "surface-container": "#f5f5f7",
        "surface-container-high": "#eff0f2",
        "surface-container-highest": "#e7e7ea",
        outline: "#d2d2d7",
        "outline-variant": "#e8e8ed",

        signal: "#f7a600",

        // Primary = near-black, the single solid-CTA colour.
        primary: "#1d1d1f",
        "on-primary": "#ffffff",
        "primary-container": "#15171a",
        "on-primary-container": "#ffffff",
        "primary-fixed": "#15171a",
        "primary-fixed-dim": "#15171a",
        "on-primary-fixed": "#ffffff",
        "on-primary-fixed-variant": "#ffffff",
        tangerine: "#15171a",

        // Secondary = muted amber, used only for "pending / needs attention".
        secondary: "#8a5a00",
        "on-secondary": "#ffffff",
        "secondary-container": "#fff4e5",
        "on-secondary-container": "#8a5a00",
        "secondary-fixed": "#fff4e5",
        "secondary-fixed-dim": "#fff4e5",
        "on-secondary-fixed": "#8a5a00",
        "on-secondary-fixed-variant": "#8a5a00",
        marigold: "#8a5a00",

        // Tertiary = muted green, used only for "confirmed / available / on".
        tertiary: "#1e7a34",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#e6f4ea",
        "on-tertiary-container": "#1e7a34",
        "tertiary-fixed": "#e6f4ea",
        "tertiary-fixed-dim": "#e6f4ea",
        "on-tertiary-fixed": "#1e7a34",
        "on-tertiary-fixed-variant": "#1e7a34",
        leaf: "#1e7a34",
        teal: "#1e7a34",

        error: "#b3261e",
        "on-error": "#ffffff",
        "error-container": "#fce8e6",
        "on-error-container": "#b3261e",

        "inverse-surface": "#15171a",
        "inverse-on-surface": "#ffffff",
        "inverse-primary": "#ffffff",
        "surface-tint": "#15171a",
      },
      borderRadius: {
        DEFAULT: "8px",
        lg: "12px",
        xl: "20px",
        "2xl": "28px",
        full: "9999px",
      },
      spacing: {
        "container-padding": "24px",
        "stack-md": "16px",
        "stack-lg": "32px",
        "stack-sm": "8px",
        gutter: "24px",
        unit: "4px",
      },
      fontFamily: {
        "display-lg": ["Geist Variable", "Inter Variable", "system-ui", "sans-serif"],
        "headline-lg": ["Geist Variable", "Inter Variable", "system-ui", "sans-serif"],
        "headline-lg-mobile": ["Geist Variable", "Inter Variable", "system-ui", "sans-serif"],
        "headline-md": ["Geist Variable", "Inter Variable", "system-ui", "sans-serif"],
        "body-lg": ["Inter Variable", "system-ui", "sans-serif"],
        "body-md": ["Inter Variable", "system-ui", "sans-serif"],
        "label-md": ["Inter Variable", "system-ui", "sans-serif"],
        "code-sm": ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        tile: "0 1px 2px rgb(0 0 0 / 0.04), 0 12px 40px rgb(0 0 0 / 0.08)",
      },
      fontSize: {
        "display-lg": ["clamp(2.75rem, 7vw, 5.5rem)", { lineHeight: "1.02", letterSpacing: "-0.045em", fontWeight: "600" }],
        title: ["clamp(2rem, 4.4vw, 3.5rem)", { lineHeight: "1.06", letterSpacing: "-0.035em", fontWeight: "600" }],
        "headline-lg": ["28px", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-lg-mobile": ["24px", { lineHeight: "1.25", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-md": ["18px", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "1.55", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "1.5", fontWeight: "400" }],
        "label-md": ["13px", { lineHeight: "1.4", letterSpacing: "0", fontWeight: "500" }],
        "code-sm": ["13px", { lineHeight: "1.4", fontWeight: "500" }],
      },
    },
  },
  plugins: [],
};
export default config;
