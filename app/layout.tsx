import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/google-sans-flex";
import "./globals.css";
import { Preloader } from "@/components/site/preloader";
import { SmoothScroll } from "@/components/site/smooth-scroll";

export const metadata: Metadata = {
  title: {
    default: "Aurelia Motorworks — Cars, motorcycles & parts",
    template: "%s · Aurelia Motorworks",
  },
  description:
    "Cars, motorcycles and parts. Explore every angle, then reserve online with one Google account.",
  applicationName: "Aurelia Motorworks",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08050f" },
    { media: "(prefers-color-scheme: light)", color: "#f4efe6" },
  ],
  colorScheme: "dark light",
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("aurelia-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="grain min-h-svh bg-canvas font-sans text-fg antialiased">
        <SmoothScroll />
        <Preloader />
        {children}
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </body>
    </html>
  );
}
