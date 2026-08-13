import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {notFound} from 'next/navigation';
import {routing} from '../../i18n/routing';
import {setRequestLocale} from 'next-intl/server';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

// Suppress hydration mismatch warnings on <html> tag (dev-mode instrumentation artifact)
const HtmlWithWarningSuppression = ({children}) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const suppressHydrationWarning = true;
  return (
    <html lang="fr" suppressHydrationWarning={suppressHydrationWarning}>
      {children}
    </html>
  );
};

export default async function LocaleLayout({
  children,
  params
}) {
  const locale = (await params).locale;

  // Validate locale
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Load messages
  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch {
    messages = (await import(`../../messages/en.json`)).default;
  }

  return (
    <HtmlWithWarningSuppression>
      <body>
        <NextIntlClientProvider messages={messages} locale={locale}>
          {children}
        </NextIntlClientProvider>
      </body>
    </HtmlWithWarningSuppression>
  );
}
