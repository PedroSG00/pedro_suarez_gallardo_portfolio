import { SITE } from "@/content/site";
import { routing } from "@/i18n/routing";

type SeoMetadata = {
  title: string;
  description: string;
};

function buildCanonicalUrl(locale: string): string {
  return new URL(`/${locale}`, SITE.canonicalOrigin).href;
}

export function getCanonicalUrl(locale: string): string {
  if (!routing.locales.some((supportedLocale) => supportedLocale === locale)) {
    throw new RangeError(`Unsupported home locale: ${locale}`);
  }

  return buildCanonicalUrl(locale);
}

export function getCanonicalUrls(locales: readonly string[]): string[] {
  return locales.map(buildCanonicalUrl);
}

export function getLanguageAlternates() {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, getCanonicalUrl(locale)]),
  );

  return { ...languages, "x-default": getCanonicalUrl(routing.defaultLocale) };
}

export function getRequiredSeoMetadata(
  locale: string,
  messagesByLocale: Readonly<Record<string, Partial<SeoMetadata> | undefined>>,
): SeoMetadata {
  const messages = messagesByLocale[locale];
  if (
    typeof messages?.title !== "string" ||
    messages.title.trim() === "" ||
    typeof messages.description !== "string" ||
    messages.description.trim() === ""
  ) {
    throw new Error(`Missing required SEO metadata for locale "${locale}"`);
  }

  return { title: messages.title, description: messages.description };
}

export function isIndexable(origin: string, normalizedPathname: string): boolean {
  return (
    SITE.canonicalOrigin === origin &&
    routing.locales.some((locale) => normalizedPathname === `/${locale}`)
  );
}
