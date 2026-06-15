import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ScrollProgress from "@/components/ScrollProgress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Deepakraj B | Software Developer & Product Engineer",
  description:
    "Software Developer building product-based solutions, AI-enabled systems, and real-world automation workflows. Shipped RFID tracking for the Indian Army, AI crowd monitoring for Indian Railways, and NL2SQL agents for internal tooling.",
  keywords: [
    "Software Developer",
    "Product Engineer",
    "AI Workflows",
    "LangGraph",
    "FastAPI",
    "React",
    "Next.js",
    "Java",
    "Python",
    "Deepakraj B",
  ],
  openGraph: {
    title: "Deepakraj B | Software Developer & Product Engineer",
    description:
      "Product-focused developer shipping AI-enabled systems, RFID tracking, and automation workflows end-to-end.",
    type: "website",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
        <ScrollProgress />
        {children}
      </body>
    </html>
  );
}
