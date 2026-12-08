'use client';

import { useTranslations } from 'next-intl';
import { Mail, NavArrowDown } from 'iconoir-react';
import Link from '@/components/ui/Link/Link';
import Reveal from '@/components/ui/Reveal/Reveal';
import RevealGroup from '@/components/ui/RevealGroup/RevealGroup';
import './Hero.module.css';

type HeroMessage =
  | 'name'
  | 'role'
  | 'pitch'
  | 'support'
  | 'meta'
  | 'ctaPrimary'
  | 'ctaSecondary';

type HeroContent = Partial<Record<HeroMessage, string>>;

type Props = {
  content?: HeroContent;
  primaryHref?: string;
  secondaryHref?: string;
};

export default function Hero({
  content,
  primaryHref = '#work',
  secondaryHref = '#contact',
}: Props) {
  const t = useTranslations('hero');
  const text = (key: HeroMessage): string =>
    content?.[key] ?? (t.has(key) ? t(key) : '');

  const name = text('name');
  const role = text('role');
  const pitch = text('pitch');
  const support = text('support');
  const meta = text('meta');
  const ctaPrimary = text('ctaPrimary');
  const ctaSecondary = text('ctaSecondary');
  const cursor = '█';

  return (
    <section
      aria-labelledby={name ? 'hero-name' : undefined}
      className="mx-auto max-w-[calc(var(--grid-max-width)+2*var(--grid-gutter))] px-(--grid-gutter) pt-8 pb-14 max-md:flex max-md:min-h-[calc(100svh-var(--nav-height)-var(--spacing)*20)] max-md:flex-col max-md:justify-evenly md:pt-6 md:pb-16"
    >
      {name && (
        <h1 id="hero-name" aria-label={name} className="font-emphasis leading-(--text-display--line-height)">
          {name.split(' ').map((word, index, words) => (
            <span key={word} aria-hidden="true" data-hero-line>
              <span aria-hidden="true">{word}</span>
              {index === words.length - 1 && (
                <span data-hero-cursor aria-hidden="true">{cursor}</span>
              )}
            </span>
          ))}
        </h1>
      )}
      <div data-hero-intro className="grid gap-5 border-t-(length:--line-width) border-line pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_auto] xl:gap-10">
        <div className="grid content-start gap-1">
          {role && <Reveal variant="rise"><p className="text-body font-emphasis">{role}</p></Reveal>}
          {meta && <Reveal variant="rise"><p className="text-meta text-ink-muted">{meta}</p></Reveal>}
        </div>
        <div className="grid content-start gap-2">
          {pitch && <Reveal variant="rise"><p className="max-w-prose text-body text-pretty">{pitch}</p></Reveal>}
          {support && <Reveal variant="rise"><p className="text-meta text-ink-muted">{support}</p></Reveal>}
        </div>
        <div data-hero-actions className="flex flex-wrap gap-2 max-[23rem]:grid xl:grid xl:content-start">
          <RevealGroup variant="rise">
            {ctaPrimary && (
              <Link href={primaryHref} tone="primary" className="w-full justify-between">
                {ctaPrimary}<NavArrowDown aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            )}
            {ctaSecondary && (
              <Link href={secondaryHref} className="w-full justify-between">
                {ctaSecondary}<Mail aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            )}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
