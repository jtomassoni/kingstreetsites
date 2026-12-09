import type { Config } from "tailwindcss";

/**
 * Tailwind drops opacity modifiers on plain `var(--token)` colors, so classes
 * like `border-border/80` never emit and borders stay the preflight gray.
 * A function color lets `/80` become a real color-mix.
 */
function themeColor(variable: string, fallback?: string) {
  const value = fallback ? `var(${variable}, ${fallback})` : `var(${variable})`;
  const resolve = ({ opacityValue }: { opacityValue?: string | number }) => {
    if (opacityValue == null) return value;
    if (typeof opacityValue === "string" && opacityValue.trim().startsWith("var(")) {
      return value;
    }
    const amount = Number(opacityValue);
    if (!Number.isFinite(amount) || amount >= 1) return value;
    if (amount <= 0) return "transparent";
    const percent = Math.round(amount * 1000) / 10;
    return `color-mix(in srgb, ${value} ${percent}%, transparent)`;
  };
  // Tailwind accepts a function here; its public color type only lists strings.
  return resolve as unknown as string;
}

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./modules/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crm: {
          bg: "rgb(var(--crm-bg) / <alpha-value>)",
          surface: "rgb(var(--crm-surface) / <alpha-value>)",
          raised: "rgb(var(--crm-raised) / <alpha-value>)",
          border: "rgb(var(--crm-border) / <alpha-value>)",
          text: "rgb(var(--crm-text) / <alpha-value>)",
          muted: "rgb(var(--crm-muted) / <alpha-value>)",
          faint: "rgb(var(--crm-faint) / <alpha-value>)",
          accent: "rgb(var(--crm-accent) / <alpha-value>)",
          "accent-hover": "rgb(var(--crm-accent-hover) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "#0c1222",
          muted: "#3d4a63",
          faint: "#64748b"
        },
        cream: {
          DEFAULT: "#faf8f5",
          dark: "#f0ebe3"
        },
        brand: {
          DEFAULT: "#0d9488",
          light: "#2dd4bf",
          dark: "#0f766e",
          glow: "rgba(13, 148, 136, 0.35)"
        },
        accent: {
          DEFAULT: themeColor("--accent"),
          foreground: themeColor("--accent-foreground"),
          warm: "#d97706",
          rose: "#e11d48"
        },
        background: themeColor("--background"),
        foreground: themeColor("--foreground"),
        card: {
          DEFAULT: themeColor("--card"),
          foreground: themeColor("--card-foreground"),
        },
        popover: {
          DEFAULT: themeColor("--popover"),
          foreground: themeColor("--popover-foreground"),
        },
        primary: {
          DEFAULT: themeColor("--primary", "#0d9488"),
          foreground: themeColor("--primary-foreground", "#eef6f1"),
        },
        secondary: {
          DEFAULT: themeColor("--secondary"),
          foreground: themeColor("--secondary-foreground"),
        },
        muted: {
          DEFAULT: themeColor("--muted"),
          foreground: themeColor("--muted-foreground"),
        },
        destructive: {
          DEFAULT: themeColor("--destructive"),
          foreground: themeColor("--destructive-foreground"),
        },
        border: themeColor("--border"),
        input: themeColor("--input"),
        ring: themeColor("--ring"),
        success: themeColor("--success")
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        display: ["var(--font-display)", "Georgia", "serif"]
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(12, 18, 34, 0.08), 0 12px 48px -12px rgba(12, 18, 34, 0.12)",
        "card-hover": "0 8px 32px -4px rgba(12, 18, 34, 0.12), 0 24px 64px -16px rgba(12, 18, 34, 0.16)",
        glow: "0 0 60px -12px var(--tw-shadow-color)",
        mockup: "0 25px 80px -20px rgba(12, 18, 34, 0.35)"
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out forwards",
        "fade-in": "fade-in 0.5s ease-out forwards",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s ease-in-out infinite",
        "toast-in": "toast-in 180ms ease-out",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" }
        },
        shimmer: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.8" }
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, rgba(12,18,34,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(12,18,34,0.04) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(13,148,136,0.15), transparent 70%)"
      },
      backgroundSize: {
        grid: "48px 48px"
      }
    }
  },
  plugins: []
};

export default config;
