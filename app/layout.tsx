import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/src/components/providers";
import { InlineScript } from "@/components/shared/inline-script";
import "./globals.css";
import { ACTIVE_PALETTE, paletteBrandVars } from "@/src/theme/palettes";

// Archivo carries the whole UI: normal width for body copy, its semi-expanded
// width (the `wdth` axis) for headings. See globals.css.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The public site's faces, from Fontshare: Panchang is the wide, engineered
// display cut for headlines; Switzer carries body copy and data.
const panchang = localFont({
  variable: "--font-panchang",
  src: [
    { path: "./fonts/Panchang-500.woff2", weight: "500" },
    { path: "./fonts/Panchang-700.woff2", weight: "700" },
  ],
});

const switzer = localFont({
  variable: "--font-switzer",
  src: [
    { path: "./fonts/Switzer-400.woff2", weight: "400" },
    { path: "./fonts/Switzer-500.woff2", weight: "500" },
    { path: "./fonts/Switzer-600.woff2", weight: "600" },
  ],
});

export const metadata: Metadata = {
  title: {
    default: "Vigahs Technologies — Marine engineering, Singapore",
    template: "%s | Vigahs Technologies",
  },
  description:
    "Ship repair, engine overhaul and machinery services for vessels calling at Singapore, since 2005.",
};

/**
 * Runs synchronously in <head> during HTML parsing, before first paint, so the
 * correct light/dark theme is applied with no flash. Reads the same
 * localStorage key the ThemeProvider uses and resolves "system" via matchMedia.
 * See: node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${geistMono.variable} ${panchang.variable} ${switzer.variable} h-full antialiased`}
      data-palette={ACTIVE_PALETTE.id}
      style={paletteBrandVars(ACTIVE_PALETTE)}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
