import { Providers } from "@/components/Providers";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const abbaGarima = localFont({
  src: "../AbbaGarima-Regular.ttf",
  variable: "--font-abba-garima",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ጦማርያን",
  description: "Minimal Ethiopic typing for calm practice",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="am"
      suppressHydrationWarning
      className={`${abbaGarima.variable} ${abbaGarima.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--wood-bg)] text-[var(--wood-foreground)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}