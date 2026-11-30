import { hasLocale } from 'next-intl';
import { locale as rootLocale } from 'next/root-params';
import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

import { routing } from '@/i18n/routing';

export default getRequestConfig(async (params) => {
  const candidate = params.locale ?? (await rootLocale()) ?? (await params.requestLocale);

  if (!hasLocale(routing.locales, candidate)) {
    notFound();
  }

  return {
    locale: candidate,
    messages: (await import(`../../messages/${candidate}.json`)).default,
  };
});
