import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import ThemeProvider from '@/components/providers/ThemeProvider';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { getNavigation } from '@/lib/cms/navigation';
import { getSettings } from '@/lib/cms/settings';
import { getSchemas } from '@/lib/cms/schema';
import SchemaMarkup from '@/components/common/SchemaMarkup';
import { Suspense } from 'react';
import { SITE_URL } from '@/lib/cms/metadata';
import EnquiryDialog from '@/components/contact/EnquiryDialog';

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

const LOCALE = 'en'; // becomes dynamic when the /es and /pt routes exist

// shown when the CMS has no default yet, or its database is down
const FALLBACK_TITLE = 'US Trade Data | Import & Export Intelligence';
const FALLBACK_DESCRIPTION =
  'Explore US import and export data, shipment records, buyers and suppliers.';

// if the CMS database is down, the site still opens with its built-in menus and texts
async function safe(run, fallback) {
  try {
    return await run();
  } catch (error) {
    console.error('CMS read failed:', error.message);
    return fallback;
  }
}

// the site-wide defaults. A page that sets its own metadata replaces these.
export async function generateMetadata() {
  const settings = await safe(() => getSettings(LOCALE), {});
  return {
    metadataBase: new URL(SITE_URL),
    title: settings.defaultMetaTitle || FALLBACK_TITLE,
    description: settings.defaultMetaDescription || FALLBACK_DESCRIPTION,
  };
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

export default async function RootLayout({ children }) {
  const [nav, settings, schemas] = await Promise.all([
    safe(() => getNavigation(LOCALE), {}),
    safe(() => getSettings(LOCALE), {}),
    safe(() => getSchemas(), []),
  ]);

  return (
    <html data-scroll-behavior="smooth" lang={LOCALE} suppressHydrationWarning>
      <body className={`${inter.variable} ${plusJakarta.variable}`}>
        <Analytics id={settings.analyticsId} />
        <Suspense fallback={null}>
          <SchemaMarkup items={schemas} />
        </Suspense>
        <ThemeProvider>
          <Header nav={nav.header ?? []} settings={settings} />
          {children}
          <EnquiryDialog />
          <Footer nav={nav} settings={settings} />
        </ThemeProvider>
      </body>
    </html>
  );
}
