import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Startup Necromancer",
  description:
    "Resurrect a dying startup in 12 months. A dark-fantasy war room that teaches real unit economics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-stone-200 antialiased">
        {children}
      </body>
    </html>
  );
}
