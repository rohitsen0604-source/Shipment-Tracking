import type { Metadata } from "next";
import { CompanyProvider } from "@/components/providers/CompanyProvider";
import { brandConfig } from "@/config/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${brandConfig.name} Admin — Dispatch Console`,
    template: `%s · ${brandConfig.name} Admin`,
  },
  description: `Operations and shipment management console for ${brandConfig.name}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-canvas text-charcoal antialiased">
        <CompanyProvider>{children}</CompanyProvider>
      </body>
    </html>
  );
}
