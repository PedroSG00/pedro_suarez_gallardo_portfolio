import { SITE } from "@/content/site";

export function getCanonicalUrl(locale: string): string {
  if (locale !== "en" && locale !== "es") {
    throw new RangeError(`Unsupported home locale: ${locale}`);
  }

  return new URL(`/${locale}`, SITE.canonicalOrigin).href;
}

export function getLanguageAlternates() {
  const en = getCanonicalUrl("en");

  return { en, es: getCanonicalUrl("es"), "x-default": en };
}

export function isIndexable(origin: string, normalizedPathname: string): boolean {
  return SITE.canonicalOrigin === origin && (normalizedPathname === "/en" || normalizedPathname === "/es");
}
