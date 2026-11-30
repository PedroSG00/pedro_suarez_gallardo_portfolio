import { describe, expect, it } from "vitest";
import { getCanonicalUrl, getLanguageAlternates, isIndexable } from "@/lib/seo";

describe("home SEO URLs", () => {
  it.each([
    ["en", "https://pedrosuarez.dev/en"],
    ["es", "https://pedrosuarez.dev/es"],
  ])("uses the clean absolute URL of the %s home as its canonical", (locale, expected) => {
    expect(getCanonicalUrl(locale)).toBe(expected);
  });

  it("links both localized homes reciprocally and defaults to English", () => {
    expect(getLanguageAlternates()).toEqual({
      en: "https://pedrosuarez.dev/en",
      es: "https://pedrosuarez.dev/es",
      "x-default": "https://pedrosuarez.dev/en",
    });
  });

  it.each(["", "fr", "EN", "ES", "en/", "/es", "en?ref=campaign", "es#contact", "toString"])(
    "rejects %j rather than publishing an alternative canonical URL",
    (locale) => {
      expect(() => getCanonicalUrl(locale)).toThrow(RangeError);
    },
  );
});

describe("page indexability", () => {
  it.each([
    ["https://pedrosuarez.dev", "/en", true],
    ["https://pedrosuarez.dev", "/es", true],
    ["http://pedrosuarez.dev", "/en", false],
    ["https://www.pedrosuarez.dev", "/es", false],
    ["https://preview.example.test", "/en", false],
    ["https://pedrosuarez.dev:8443", "/es", false],
    ["https://pedrosuarez.dev", "/", false],
    ["https://pedrosuarez.dev", "/en/unknown", false],
    ["https://pedrosuarez.dev", "/fr", false],
    ["https://pedrosuarez.dev", "/en/es", false],
    ["https://pedrosuarez.dev", "/en-US", false],
    ["https://pedrosuarez.dev.invalid", "/en", false],
    ["https://pedrosuarez.dev@preview.example.test", "/en", false],
    ["", "/en", false],
    ["not an origin", "/es", false],
  ])("for origin %j and normalized path %j is %s", (origin, pathname, expected) => {
    expect(isIndexable(origin, pathname)).toBe(expected);
  });
});
