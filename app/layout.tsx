import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wire Sizing & Cost Optimizer",
  description: "Professional electrical wire sizing calculator with real-time cost estimates for contractors",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
