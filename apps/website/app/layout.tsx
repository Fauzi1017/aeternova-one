import { T } from "@/components/language";
import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/language";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/header";
import { ScrollEngine } from "@/components/parallax";
import { Footer, JsonLd } from "@/components/ui";
import { site } from "@/lib/site";
import "./globals.css";
const manrope = localFont({
  src: "../public/fonts/manrope-latin.woff2",
  weight: "200 800",
  variable: "--font-heading",
  display: "swap",
});
const inter = localFont({
  src: "../public/fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-body",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Aeternova — Powering what comes next.",
    template: "%s | Aeternova",
  },
  description:
    "Solar energy mulai 500 W dan custom IoT yang dirancang untuk kebutuhan Anda.",
  icons: { icon: "/icon.svg" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale =
    (await cookies()).get("aeternova-locale")?.value === "en" ? "en" : "id";
  return (
    <html lang={locale} className={`${manrope.variable} ${inter.variable}`}>
      <body id="top">
        <LanguageProvider initialLocale={locale}>
          <ScrollEngine />
          <a href="#main" className="skip-link">
            <T>{" Langsung ke konten "}</T>
          </a>
          <Header />
          <main id="main">
            <T>{children}</T>
          </main>
          <Footer />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Organization",
              name: site.name,
              url: site.url,
              description: "Solar energy & custom IoT systems",
              ...(site.email ? { email: site.email } : {}),
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
