import type { Metadata } from "next";
import { Geist, Geist_Mono, Caveat, Outfit, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import ScrollProgress from "@/components/scroll-progress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VA Force - AI Powered Business Automation & CRM Solutions",
  description: "VA Force helps businesses scale faster with powerful automation, AI systems, and custom software integrations. From GoHighLevel bots to advanced AI workflows.",
  icons: {
    icon: "https://assets.cdn.filesafe.space/XgKDe6KOSdIG9IWlQxy3/media/696903167a8acbba4ceb05b8.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} ${outfit.variable} ${instrumentSerif.variable} h-full antialiased`}
      suppressHydrationWarning={true}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-[var(--page-bg)]" style={{ backgroundImage: 'var(--body-glow)' }}>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('vaf-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
        <ScrollProgress />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
