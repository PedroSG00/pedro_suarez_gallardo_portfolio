import { useLocale, useTranslations } from 'next-intl';
import { Mail } from 'iconoir-react';
import Link from '@/components/ui/Link/Link';
import Reveal from '@/components/ui/Reveal/Reveal';
import Section from '@/components/ui/Section/Section';
import SectionHeading from '@/components/ui/SectionHeading/SectionHeading';
import { SITE } from '@/content/site';
import { buildContactLinks } from '@/lib/contact-links';
import type { Locale } from '@/lib/locale';

export default function Contact() {
  const locale = useLocale() as Locale;
  const t = useTranslations('contact');
  const tShared = useTranslations('shared');
  const domainStart = SITE.email.indexOf('@');
  const links = buildContactLinks(locale, 'contact', SITE, {
    email: t('email'),
    linkedin: t('linkedin'),
    github: t('github'),
    cv: t('cv'),
    newTab: tShared('newTab'),
  });

  return (
    <Section id="contact" labelledBy="contact-heading">
      <Reveal variant="clip" isLastSection>
        <SectionHeading id="contact-heading" index="04" label={t('intro')} />
        <div className="grid gap-5 pb-10 wrap-anywhere md:gap-6 md:pb-12">
          <h3 className="max-w-[22ch] text-title-lg text-balance">{t('title')}</h3>
          <p className="max-w-prose text-body text-pretty">{t('body')}</p>
          <ul className="flex flex-wrap gap-2 md:gap-3">
            {links.map(({ channel, label, href, target }) => {
              const isEmail = channel === 'email';

              return (
                <li key={channel} className={isEmail ? 'min-w-0 basis-full' : undefined}>
                  <Link
                    href={href}
                    target={target}
                    className={isEmail ? 'w-full justify-between px-3 py-4 transition-none focus-visible:bg-ink focus-visible:text-surface sm:px-6' : undefined}
                  >
                    {isEmail ? (
                      <span className="grid min-w-0 gap-2 wrap-anywhere">
                        <span className="flex items-center gap-2">
                          <Mail aria-hidden="true" className="size-4 shrink-0" />
                          {label}
                        </span>{' '}
                        <span className="text-title">{SITE.email.slice(0, domainStart)}<wbr />{SITE.email.slice(domainStart)}</span>
                      </span>
                    ) : label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
