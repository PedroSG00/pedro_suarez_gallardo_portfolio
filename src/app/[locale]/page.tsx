import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { alt, contentType, size } from '@/app/opengraph-image';
import { SECTION_DEFINITIONS } from '@/content/sections';
import { SITE } from '@/content/site';
import About from '@/components/sections/About/About';
import Contact from '@/components/sections/Contact/Contact';
import Hero from '@/components/sections/Hero/Hero';
import Stack from '@/components/sections/Stack/Stack';
import Work from '@/components/sections/Work/Work';
import { routing } from '@/i18n/routing';
import {
  getCanonicalUrl,
  getLanguageAlternates,
  getRequiredSeoMetadata,
} from '@/lib/seo';

const SECTIONS = {
  about: About,
  work: Work,
  stack: Stack,
  contact: Contact,
};

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'seo' });
  const { title, description } = getRequiredSeoMetadata(locale, {
    [locale]: {
      title: t.has('title') ? t('title') : undefined,
      description: t.has('description') ? t('description') : undefined,
    },
  });
  const canonical = getCanonicalUrl(locale);

  return {
    metadataBase: new URL(SITE.canonicalOrigin),
    title,
    description,
    alternates: { canonical, languages: getLanguageAlternates() },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: '/opengraph-image', alt, type: contentType, ...size }],
    },
  };
}

export default function LocalePage() {
  return (
    <>
      <Hero primaryHref="#work" secondaryHref="#contact" />
      {SECTION_DEFINITIONS.map(({ id }) => {
        const SectionComponent = SECTIONS[id];
        return <SectionComponent key={id} />;
      })}
    </>
  );
}
