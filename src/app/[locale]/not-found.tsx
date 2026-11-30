import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

// The root file-based image is shared by the homepages, not by localized errors.
export const metadata: Metadata = { openGraph: { images: [] } };

export default function NotFound() {
  const t = useTranslations('shared.notFound');

  return (
    <>
      {t.has('title') && <h1>{t('title')}</h1>}
      {t.has('message') && <p>{t('message')}</p>}
    </>
  );
}
