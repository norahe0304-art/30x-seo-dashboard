import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "30x SEO Dashboard — Jet Partners",
  description: "SEO operations dashboard for jetpartners.aero",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Nav />
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
