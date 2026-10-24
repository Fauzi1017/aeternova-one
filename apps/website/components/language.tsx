"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import Image, { type ImageProps } from "next/image";
import { translate, type Locale } from "@/lib/i18n";
const LanguageContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>({ locale: "id", setLocale: () => {} });
export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const [locale, setCurrent] = useState<Locale>(initialLocale);
  function setLocale(next: Locale) {
    setCurrent(next);
    document.cookie = `aeternova-locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    document.documentElement.lang = next;
    router.refresh();
  }
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LanguageContext.Provider value={{ locale, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const { locale, setLocale } = useContext(LanguageContext);
  return { locale, setLocale, t: (text: string) => translate(text, locale) };
}
export function T({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return typeof children === "string" ? t(children) : children;
}
export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  return (
    <div
      className="language-switcher"
      role="group"
      aria-label={locale === "en" ? "Language" : "Bahasa"}
    >
      <button
        type="button"
        lang="id"
        aria-label="Bahasa Indonesia"
        aria-pressed={locale === "id"}
        onClick={() => setLocale("id")}
      >
        ID
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        lang="en"
        aria-label="English"
        aria-pressed={locale === "en"}
        onClick={() => setLocale("en")}
      >
        EN
      </button>
    </div>
  );
}
export function LocalizedImage(props: ImageProps) {
  const { t } = useLanguage();
  return <Image {...props} alt={t(props.alt)} />;
}

export function LocalizedLink(props: ComponentProps<typeof Link>) {
  const { t } = useLanguage();
  return (
    <Link
      {...props}
      aria-label={props["aria-label"] ? t(props["aria-label"]) : undefined}
    />
  );
}
