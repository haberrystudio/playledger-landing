import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({
  src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "PlayLedger | Billing software for game centres in India",
  description:
    "PlayLedger by Haberry runs live timers for every snooker table, PlayStation, Xbox and PC, bills by the minute, and puts chai and snacks on the same bill. Book a demo on WhatsApp.",
  openGraph: {
    title: "PlayLedger: every minute on the floor is on the bill",
    description:
      "Game centre management and billing for snooker clubs, gaming cafes and gaming zones in India.",
    type: "website",
  },
};

const videoJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "PlayLedger in one minute: product tour",
  description:
    "A walk through PlayLedger, billing software for game centres in India: the live floor, 3D view, starting a session, adding chai and snacks to the bill, payments and dues.",
  thumbnailUrl:
    "https://getplayledger.haberrystudio.com/assets/playledger-tour-poster.webp",
  uploadDate: "2026-12-20",
  duration: "PT58S",
  contentUrl:
    "https://getplayledger.haberrystudio.com/assets/playledger-tour-1080.mp4",
  inLanguage: "en-IN",
  publisher: {
    "@type": "Organization",
    name: "Haberry Studio",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={geist.className}
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
