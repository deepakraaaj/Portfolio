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
  title: "Deepakraj B | Software Engineer",
  description:
    "Software Engineer at KritiLabs, Chennai. Led the ERPNext team for a 700-employee manufacturer, built an RFID pilot for a defence camp, wrote the backend for a railway crowd monitoring pilot at a major 2025 event, and now building a journey risk platform for a national fuel company's tanker fleet.",
  keywords: [
    "Software Engineer",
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
    title: "Deepakraj B | Software Engineer",
    description:
      "Software Engineer at KritiLabs, Chennai. ERPNext for a 700-employee manufacturer, an RFID pilot for a defence camp, a railway crowd monitoring pilot at a major 2025 event, and journey risk for a 26,000-truck fuel fleet.",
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
