import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const v = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      colors: {
        border: v("border"),
        input: v("input"),
        ring: v("ring"),
        background: v("background"),
        foreground: v("foreground"),
        primary: { DEFAULT: v("primary"), foreground: v("primary-foreground") },
        secondary: { DEFAULT: v("secondary"), foreground: v("secondary-foreground") },
        muted: { DEFAULT: v("muted"), foreground: v("muted-foreground") },
        accent: { DEFAULT: v("accent"), foreground: v("accent-foreground") },
        destructive: { DEFAULT: v("destructive"), foreground: v("destructive-foreground") },
        card: { DEFAULT: v("card"), foreground: v("card-foreground") },
        popover: { DEFAULT: v("popover"), foreground: v("popover-foreground") },
        priority: { low: v("p-low"), medium: v("p-medium"), high: v("p-high"), urgent: v("p-urgent") },
        cat: {
          billing: v("c-billing"),
          bug: v("c-bug"),
          feature_request: v("c-feature"),
          account: v("c-account"),
          other: v("c-other"),
        },
      },
      borderRadius: { xl: "var(--radius)", "2xl": "calc(var(--radius) + 4px)" },
      boxShadow: {
        soft: "0 1px 0 hsl(var(--shadow) / 0.03), 0 1px 2px hsl(var(--shadow) / 0.05), 0 10px 24px -14px hsl(var(--shadow) / 0.14)",
        pop: "0 1px 2px hsl(var(--shadow) / 0.1), 0 12px 32px -8px hsl(var(--shadow) / 0.28)",
        key: "inset 0 1px 0 hsl(0 0% 100% / 0.2), 0 1px 2px hsl(var(--primary) / 0.45), 0 4px 12px -4px hsl(var(--primary) / 0.5)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        pop: { from: { opacity: "0", transform: "scale(0.97)" }, to: { opacity: "1", transform: "scale(1)" } },
        "slide-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        "fade-in": "fade-in 180ms ease-out",
        "slide-up": "slide-up 200ms ease-out",
        pop: "pop 200ms cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [animate],
};

export default config;
