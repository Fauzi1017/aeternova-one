import type { Metadata } from "next";
import { cookies } from "next/headers";
import { translate } from "./i18n";
import { site } from "./site";
export async function metadata(
  title: string,
  description: string,
  path: string,
): Promise<Metadata> {
  const locale =
    (await cookies()).get("aeternova-locale")?.value === "en" ? "en" : "id";
  title = translate(title, locale);
  description = translate(description, locale);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      locale: locale === "en" ? "en_US" : "id_ID",
      images: [
        {
          url: site.poster,
          width: 2200,
          height: 1467,
          alt: translate("Panel surya menyerap cahaya matahari", locale),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [site.poster],
    },
  };
}
