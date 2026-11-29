import type { Metadata } from "next";
import { Raleway, Roboto } from "next/font/google";
import "./globals.css";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "U-LET — Semua Saldomu, Satu Kendali",
  description:
    "Kenali U-LET, konsep money aggregator dan payment orchestrator untuk memantau berbagai sumber dana, pembayaran multisumber, dan pengingat langganan digital.",
  keywords: [
    "U-LET",
    "Universal Wallet",
    "money aggregator",
    "payment orchestrator",
    "split payment",
    "multi-wallet",
    "subscription reminder",
    "smart budgeting",
  ],
  icons: {
    icon: "/brand/U-LET_Brand_Icon.png",
    shortcut: "/brand/U-LET_Brand_Icon.png",
    apple: "/brand/U-LET_Brand_Icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${raleway.variable} ${roboto.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#022f3a] font-sans selection:bg-[#7ed957]/30 selection:text-[#022f3a]">
        {children}
      </body>
    </html>
  );
}
