import type { Metadata } from "next";
import { CmsProvider } from "@/components/providers/CmsProvider";
import { CompanyProvider } from "@/components/providers/CompanyProvider";
import { brandConfig } from "@/config/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${brandConfig.name} — ${brandConfig.tagline}`,
    template: `%s · ${brandConfig.name}`,
  },
  description: brandConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-canvas text-charcoal antialiased">
        <CompanyProvider>
          <CmsProvider>{children}</CmsProvider>
        </CompanyProvider>
      </body>
    </html>
  );
}
