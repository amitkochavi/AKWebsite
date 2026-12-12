import type { Metadata } from "next";
import { SITE_URL, localeUrl } from "./constants";
import { BIRTH_YEAR } from "./age";
import { pick } from "./i18n";
import type {
  Locale,
  MediaItem,
  Page,
  SiteSettings,
} from "@/types/content";

const SITE_NAME = "Amit Kochavi";

function cleanPath(path: string) {
  if (path === "/" || path === "") return "";
  return path.startsWith("/") ? path : `/${path}`;
}

/** Per-page metadata incl. canonical, hreflang alternates, OG, Twitter. */
export function buildMetadata(opts: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const { locale, path, title, description, image } = opts;
  const c = cleanPath(path);
  const url = localeUrl(locale, c);
  // Every page gets an OG image: a page-specific one when provided, otherwise
  // the shared per-locale share card at a stable URL.
  const ogImage = image ?? `${SITE_URL}/api/og/${locale}`;
  const images = [{ url: ogImage, width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
      languages: {
        "he-IL": localeUrl("he", c),
        en: localeUrl("en", c),
        "x-default": localeUrl("he", c),
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: locale === "he" ? "he_IL" : "en_US",
      alternateLocale: locale === "he" ? "en_US" : "he_IL",
      images,
    },
    twitter: {
      card: "summary_large_image",
      site: "@AmitKochavi",
      creator: "@AmitKochavi",
      title,
      description,
      images: [ogImage],
    },
  };
}

/** Resolve a page's effective SEO title/description (override → defaults). */
export function pageSeo(page: Page, settings: SiteSettings, locale: Locale) {
  // Hebrew titles end with the Hebrew name, English titles with the English name.
  const suffix = locale === "he" ? "עמית כוכבי" : SITE_NAME;
  const title =
    pick(page.seo?.title, locale) || `${pick(page.title, locale)} | ${suffix}`;
  const description =
    pick(page.seo?.description, locale) ||
    pick(settings.seo_defaults.description, locale);
  return { title, description, image: page.seo?.og_image };
}

/* ── JSON-LD builders ─────────────────────────────────────────────────── */

/**
 * Independent coverage that identifies this specific Amit Kochavi (born 1997,
 * son of Doron Kochavi). Always included in subjectOf, on top of the media
 * items from the dashboard, so search engines can tell him apart from other
 * people with the same name.
 */
const IDENTITY_PRESS: { url: string; name: string; publisher: string }[] = [
  {
    url: "https://forbes.co.il/rankings/2017under30/",
    name: "Forbes Israel 30 Under 30, 2017",
    publisher: "Forbes Israel",
  },
  {
    url: "https://www.themarker.com/magazine/2025-01-01/ty-article-magazine/.premium/00000194-12c9-da93-a9dc-9ee9e4080000",
    name: "TheMarker 40 Under 40, 2025",
    publisher: "TheMarker",
  },
  {
    url: "https://www.israelhayom.co.il/article/297151",
    name: "CEO at 17",
    publisher: "Israel Hayom",
  },
  {
    url: "https://archive.israel21c.org/?p=106431",
    name: "At only 22, Amit Kochavi is founder and CEO of Circles",
    publisher: "ISRAEL21c",
  },
  {
    url: "https://finance.walla.co.il/item/3753758",
    name: 'עמית כוכבי מונה למנכ"ל Doss Israel',
    publisher: "Walla",
  },
];

export function personSchema(
  settings: SiteSettings,
  locale: Locale,
  press: { url: string; name: string }[] = [],
) {
  const p = settings.person_schema;
  // Consistent with the homepage subtitle.
  const jobTitle =
    locale === "he"
      ? 'מייסד ומנכ"ל סטארוול הולדינגס; יועץ בכיר לראש עיריית שדרות'
      : "Founder and CEO of Starwell Holdings; Senior Advisor to the Mayor of Sderot";
  const sameAs = Array.from(
    new Set([
      ...(p.sameAs ?? []),
      "https://x.com/AmitKochavi",
      "https://www.linkedin.com/in/amitkochavi/",
      "https://blogs.timesofisrael.com/author/amit-kochavi/",
      "https://www.crunchbase.com/person/amit-kochavi",
      "https://starwellholdings.com/our-team",
      "https://www.sapir.ac.il/staff/7054",
      "https://www.wikidata.org/wiki/Q142532373",
    ]),
  );
  // Dashboard media items first, then the fixed identity coverage; one entry per URL.
  const seen = new Set<string>();
  const coverage = [
    ...press.map((a) => ({ ...a, publisher: undefined as string | undefined })),
    ...IDENTITY_PRESS,
  ].filter((a) => (seen.has(a.url) ? false : (seen.add(a.url), true)));

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: p.name,
    alternateName: p.alternateName,
    givenName: "Amit",
    additionalName: "Lev",
    familyName: "Kochavi",
    // Separates him from other people named Amit Kochavi.
    disambiguatingDescription:
      locale === "he"
        ? 'יזם ישראלי, יליד 1997, בנו של עו"ד ויזם הנדל"ן דורון כוכבי; מייסד סירקלס (Cormi) וסטארוול הולדינגס.'
        : "Israeli entrepreneur born in 1997, son of attorney and real estate developer Doron Kochavi; founder of Circles (Cormi) and Starwell Holdings.",
    birthDate: String(BIRTH_YEAR),
    birthPlace: { "@type": "Country", name: "Israel" },
    nationality: { "@type": "Country", name: "Israel" },
    homeLocation: { "@type": "City", name: "Tel Aviv" },
    parent: {
      "@type": "Person",
      name: "Doron Kochavi",
      sameAs: "https://en.wikipedia.org/wiki/Doron_Kochavi",
    },
    url: SITE_URL,
    mainEntityOfPage: SITE_URL,
    jobTitle,
    description: pick(p.description, locale),
    image: p.image
      ? p.image.startsWith("http")
        ? p.image
        : `${SITE_URL}${p.image}`
      : undefined,
    sameAs,
    knowsAbout: p.knowsAbout,
    knowsLanguage: ["en", "he"],
    worksFor: {
      "@type": "Organization",
      "@id": "https://starwellholdings.com/#organization",
      name: "Starwell Holdings Ltd.",
      url: "https://starwellholdings.com/",
    },
    memberOf: [
      {
        "@type": "Organization",
        name: "Sapir Academic College Board of Governors",
      },
      {
        "@type": "Organization",
        name: "Kol HaAm Council (Voice of the People), Office of the President of Israel",
      },
      {
        "@type": "Organization",
        name: "Aurion, Tel Aviv University Board of Governors next generation",
      },
      { "@type": "Organization", name: "Buchman-Heyman Foundation" },
      { "@type": "Organization", name: "Herbert and Sharon Glaser Foundation" },
    ],
    award: [
      "Forbes Israel 30 Under 30 (2017)",
      "TheMarker 40 Under 40 (2025)",
    ],
    // Authoritative third-party coverage helps Google associate these pages
    // with the person entity.
    subjectOf: coverage.map((a) => ({
      "@type": "NewsArticle",
      headline: a.name,
      url: a.url,
      ...(a.publisher
        ? { publisher: { "@type": "Organization", name: a.publisher } }
        : {}),
    })),
  };
}

export function websiteSchema(settings: SiteSettings, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: pick(settings.site_name, locale),
    url: SITE_URL,
    inLanguage: locale === "he" ? "he-IL" : "en-US",
    about: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${localeUrl(locale, "/media")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Declares the main navigation to search engines. This is the structured data
 * Google reads when deciding whether to show sitelinks (the indented sub-links
 * under a result). Sitelinks remain algorithmic, but this describes the site's
 * primary sections explicitly.
 */
export function siteNavigationSchema(
  items: { name: string; path: string }[],
  locale: Locale,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Primary navigation",
    itemListElement: items.map((item, i) => ({
      "@type": "SiteNavigationElement",
      position: i + 1,
      name: item.name,
      url: localeUrl(locale, item.path),
    })),
  };
}

export function breadcrumbSchema(
  items: { name: string; path: string }[],
  locale: Locale,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: localeUrl(locale, cleanPath(item.path)),
    })),
  };
}

export function articleSchema(
  item: MediaItem,
  settings: SiteSettings,
  locale: Locale,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: pick(item.title, locale),
    description: pick(item.excerpt, locale),
    image: item.cover_image,
    datePublished: item.published_at ?? undefined,
    inLanguage: locale === "he" ? "he-IL" : "en-US",
    author: {
      "@type": "Person",
      name: settings.person_schema.name,
      url: SITE_URL,
    },
    mainEntityOfPage: localeUrl(locale, `/media/${item.slug}`),
  };
}
