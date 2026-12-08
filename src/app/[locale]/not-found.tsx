import type { Metadata } from 'next';
import { useLocale, useTranslations } from 'next-intl';
import Link from '@/components/ui/Link/Link';
import { getPathname } from '@/i18n/navigation';

const NOT_FOUND_STATUS = 404;

// The root file-based image is shared by the homepages, not by localized errors.
export const metadata: Metadata = { openGraph: { images: [] } };

export default function NotFound() {
  const locale = useLocale();
  const t = useTranslations('shared');

  return (
    <div className="mx-auto grid min-h-[65svh] max-w-[calc(var(--grid-max-width)+2*var(--grid-gutter))] content-center gap-8 px-(--grid-gutter) py-14 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:items-end">
      <div className="grid justify-items-start gap-4 wrap-anywhere">
        {t.has('notFound.title') && <h1 className="text-title-lg">{t('notFound.title')}</h1>}
        {t.has('notFound.message') && <p className="text-body">{t('notFound.message')}</p>}
        <Link href={getPathname({ href: '/', locale })} tone="primary">{t('nav.home')}</Link>
      </div>
      <span aria-hidden="true" className="border-t-(length:--line-width) border-line pt-4 text-title text-ink-muted wrap-anywhere md:text-display">
        {NOT_FOUND_STATUS}
      </span>
    </div>
  );
}
