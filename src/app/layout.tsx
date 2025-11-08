import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VoiceRoo | Perth Trade AI Phone Assistant",
  description:
    "Convert missed calls into booked jobs with a voice AI tuned for Perth electricians, plumbers, HVAC and pool services.",
  keywords: [
    "AI phone assistant",
    "Perth trades",
    "missed call automation",
    "VoiceRoo",
    "appointment booking",
  ],
  openGraph: {
    title: "VoiceRoo | Perth Trade AI Phone Assistant",
    description:
      "VoiceRoo captures every call with a natural Australian voice, books jobs, and keeps Perth trade businesses running 24/7.",
    url: "https://voiceroo.local",
    siteName: "VoiceRoo",
    type: "website",
    locale: "en_AU",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoiceRoo | Perth Trade AI Phone Assistant",
    description:
      "Premium AI call handling, scheduling, and pricing intelligence built for Perth tradies.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-[#020617] text-slate-100 antialiased selection:bg-sky-400/30 selection:text-white`}
      >
        <div className="relative min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute -top-48 right-0 h-[520px] w-[520px] rounded-full bg-sky-500/20 blur-[140px]" />
          <div className="pointer-events-none absolute bottom-[-40%] left-[-20%] h-[540px] w-[540px] rounded-full bg-violet-500/10 blur-[160px]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.15),transparent_55%)]" />
          <div className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
