import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import ThemeProvider from '@/components/providers/ThemeProvider';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import SchemaMarkup from '@/components/common/SchemaMarkup';
import { getNavigation } from '@/lib/cms/navigation';
import { getSchemas } from '@/lib/cms/schema';
import { getSettings } from '@/lib/cms/settings';
import EnquiryDialog from '../contact/EnquiryDialog';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

// if the CMS database is down, the site still opens with its built-in menus and texts
async function safe(run, fallback) {
  try {
    return await run();
  } catch (error) {
    console.error('CMS read failed:', error.message);
    return fallback;
  }
}

// the ID comes from the CMS and goes into a script, so only the known shapes are accepted
const GA_ID = /^G-[A-Z0-9]{4,20}$/i;
const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/i;

function Analytics({ id }) {
  // visits while you develop on localhost are not counted
  if (!id || process.env.NODE_ENV !== 'production') return null;

  if (GA_ID.test(id)) {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
        </Script>
      </>
    );
  }

  if (GTM_ID.test(id)) {
    return (
      <Script id="gtm-init" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`}
      </Script>
    );
  }

  return null;
}

/*
  The <html> and the frame of every page: analytics, schema, header and footer.
  It is written once and used by both root layouts:
    app/(english)/layout.js            the pages that stay English (blogs, data, company, directories)
    app/(localized)/[locale]/layout.js the pages that exist in English, Spanish and Portuguese
*/
export default async function RootFrame({ locale, children }) {
  const [nav, settings, schemas] = await Promise.all([
    safe(() => getNavigation(locale), {}),
    safe(() => getSettings(locale), {}),
    safe(() => getSchemas(), []),
  ]);

  return (
    <html data-scroll-behavior="smooth" lang={locale} suppressHydrationWarning>
      <body className={`${inter.variable} ${plusJakarta.variable}`}>
        <Analytics id={settings.analyticsId} />
        <SchemaMarkup items={schemas} />
        <EnquiryDialog />
        <ThemeProvider>
          <Header nav={nav.header ?? []} settings={settings} locale={locale} />
          {children}
          <Footer nav={nav} settings={settings} locale={locale} />
        </ThemeProvider>
        <Script src={`//code.tidio.co/sdzqyzkqyjktbhjlcr0v8xbgipvxwtc9.js`} strategy="lazyOnload" />
      </body>
    </html>
  );
}
