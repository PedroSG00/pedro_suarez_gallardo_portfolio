import { locale } from 'next/root-params';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { themeScript } from '@/lib/theme-script';
import { THEME_STORAGE_KEY } from '@/lib/theme';
import '@/styles/globals.css';
import { Geist_Mono } from 'next/font/google';
import SkipLink from '@/components/ui/SkipLink/SkipLink';
import { ThemeBootstrapScript } from '@/components/ui/ThemeControl/ThemeBootstrapScript';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import AnchorFocus from '@/components/ui/AnchorFocus/AnchorFocus';
import { SITE } from '@/content/site';
import { routing } from '@/i18n/routing';

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await locale();
  if (!hasLocale(routing.locales, lang)) {
    notFound();
  }
  setRequestLocale(lang);
  const messages = await getMessages();
  const themeBootstrapScript = `(${themeScript(THEME_STORAGE_KEY)})(window,document,localStorage)`;
  // Keep the content language explicit for screen readers that cache the document language.
  const contentLanguage = lang === 'es' ? 'es-ES' : 'en-GB';

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeBootstrapScript html={themeBootstrapScript} />
      </head>
      <body lang={contentLanguage} className="min-h-full flex flex-col">
        <NextIntlClientProvider locale={lang} messages={messages}>
          <SkipLink />
          <Navbar site={SITE} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <AnchorFocus sectionIds={['about', 'work', 'stack', 'contact']} />
          <Footer site={SITE} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
