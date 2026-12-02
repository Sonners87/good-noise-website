// JSON-LD builders. Each returns a plain object for usePageSeo's `schema`
// option (or SiteSchema for the sitewide Organization). Pass only facts that
// are visible on the page the markup sits on — leave an optional field out
// rather than guess at it.
import { ORG, ORG_ID, SITE_NAME, SITE_URL, absoluteAssetUrl, absoluteUrl } from "./site"

type JsonLd = Record<string, unknown>

/** Sitewide. No street address on purpose — the project has no public premises. */
export function organizationSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: ORG.name,
    url: `${SITE_URL}/`,
    logo: ORG.logo,
    description: ORG.description,
    email: ORG.email,
    telephone: ORG.telephone,
    areaServed: {
      "@type": "City",
      name: "Perth",
      containedInPlace: { "@type": "State", name: "Western Australia" },
    },
    founder: { "@type": "Person", name: ORG.founder },
    sameAs: ORG.sameAs,
  }
}

/** Points at the sitewide Organization node instead of repeating it. */
export function organizationRef(): JsonLd {
  return { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` }
}

export type EventSchemaInput = {
  name: string
  description: string
  /** Page path of the event, e.g. "/workshops/summer-holidays-2026-27/north-perth". */
  path: string
  /** ISO 8601 with offset — first day's start time. */
  startDate: string
  /** ISO 8601 with offset — last day's end time. */
  endDate: string
  /** Same hours every day, 24h "HH:MM". Adds an eventSchedule when given. */
  dailyTimes?: { start: string; end: string }
  venue: {
    name: string
    address: {
      streetAddress?: string
      addressLocality: string
      addressRegion: string
      postalCode?: string
      addressCountry: string
    }
  }
  offer: {
    price: number
    /** Defaults to InStock. */
    availability?: "InStock" | "SoldOut" | "LimitedAvailability"
    /** Path or absolute URL of the booking page. */
    url: string
  }
  typicalAgeRange: string
  /** Absolute or root-relative image URLs. */
  images?: string[]
}

export function eventId(path: string): string {
  return `${absoluteUrl(path)}#event`
}

export function eventSchema(e: EventSchemaInput): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": eventId(e.path),
    name: e.name,
    description: e.description,
    url: absoluteUrl(e.path),
    startDate: e.startDate,
    endDate: e.endDate,
    ...(e.dailyTimes && {
      eventSchedule: {
        "@type": "Schedule",
        startDate: e.startDate.slice(0, 10),
        endDate: e.endDate.slice(0, 10),
        startTime: e.dailyTimes.start,
        endTime: e.dailyTimes.end,
        repeatFrequency: "P1D",
        scheduleTimezone: "Australia/Perth",
      },
    }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    typicalAgeRange: e.typicalAgeRange,
    ...(e.images?.length && { image: e.images.map(absoluteAssetUrl) }),
    location: {
      "@type": "Place",
      name: e.venue.name,
      address: { "@type": "PostalAddress", ...e.venue.address },
    },
    organizer: organizationRef(),
    offers: {
      "@type": "Offer",
      price: String(e.offer.price),
      priceCurrency: "AUD",
      availability: `https://schema.org/${e.offer.availability ?? "InStock"}`,
      url: e.offer.url.startsWith("http") ? e.offer.url : absoluteUrl(e.offer.url),
    },
  }
}

/** For a hub page listing other pages (e.g. events). */
export function itemListSchema(name: string, items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  }
}

/** Question/answer text must be the exact strings rendered on the page. */
export function faqPageSchema(faqs: { q: string; a: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }
}

/** Trail from Home to the current page, current page last. */
export function breadcrumbSchema(crumbs: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  }
}
