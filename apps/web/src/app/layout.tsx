import type { Metadata } from "next";
import { Bodoni_Moda, Plus_Jakarta_Sans } from "next/font/google";
import { storeContact } from "@feeror/core/contact";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const display = Bodoni_Moda({
  variable: "--font-display-face",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Feeror: Forged for every day", template: "%s · Feeror" },
  description:
    "Feeror makes considered, long-lasting clothing for men and women. Shop online in Bangladesh with Cash on Delivery.",
  openGraph: { siteName: "Feeror", type: "website", locale: "en_BD" },
};

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Feeror",
  url: metadata.metadataBase?.toString(),
  email: storeContact.email,
  telephone: storeContact.phone,
  sameAs: [storeContact.facebook],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: storeContact.phone,
    email: storeContact.email,
    areaServed: "BD",
    availableLanguage: ["en", "bn"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLd).replace(/</g, "\\u003c"),
          }}
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
