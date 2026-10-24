import english from "./en.json";
import indonesian from "./id.json";
export type Locale = "id" | "en";
const dictionaries: Record<Locale, Record<string, string>> = {
  en: english,
  id: indonesian,
};
export function translate(text: string, locale: Locale): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  const translated = dictionaries[locale][normalized];
  if (translated)
    return text.match(/^\s/)
      ? ` ${translated}${/\s$/.test(text) ? " " : ""}`
      : `${translated}${/\s$/.test(text) ? " " : ""}`;
  if (locale === "en" && normalized.endsWith(" wajib diisi."))
    return `${translate(normalized.slice(0, -" wajib diisi.".length), locale)} is required.`;
  if (
    normalized.startsWith("Dokumentasi ") &&
    normalized.endsWith(" belum tersedia.")
  ) {
    const category = normalized.slice(
      "Dokumentasi ".length,
      -" belum tersedia.".length,
    );
    return locale === "en"
      ? `${translate(category, locale)} documentation is not available yet.`
      : `Dokumentasi ${translate(category, locale)} belum tersedia.`;
  }
  if (normalized.startsWith("Foto ilustrasi "))
    return `${locale === "en" ? "Illustrative photograph:" : "Foto ilustrasi"} ${translate(normalized.slice(15), locale)}`;
  return text;
}
