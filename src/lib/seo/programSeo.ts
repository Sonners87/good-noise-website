// Structured data for the summer 2026–27 program pages, built from the same
// ProgramConfig the page renders — so dates, venue and price in the markup
// can't drift from what a visitor sees.
import { HUB_PATH, type ProgramConfig } from "../../content/programs"
import { imageSize } from "../imageSize"
import { resolveProgramAsset } from "../programAssets"
import { breadcrumbSchema, eventSchema } from "./schema"
import type { PageSeo } from "./usePageSeo"

export const SUMMER_HUB_CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Workshops", path: "/workshops/" },
  { name: "Summer Holidays 2026–27", path: HUB_PATH },
]

/** The group photo shown beside each program's intro. */
export function programOgImage(p: ProgramConfig): PageSeo["image"] {
  const image = p.media.images["intro-side"]
  const url = image && resolveProgramAsset(image.file)
  if (!url) return undefined
  return { url, ...imageSize(url), alt: image.alt }
}

export function programEventSchema(p: ProgramConfig) {
  const image = programOgImage(p)
  return eventSchema({
    name: p.name,
    // The hero subline, verbatim.
    description: p.subline,
    path: p.path,
    startDate: p.startISO,
    endDate: p.endISO,
    dailyTimes: p.dailyTimes,
    venue: { name: p.venueName, address: p.venueAddress },
    offer: {
      price: p.priceDollars,
      url: p.soldOut ? p.path : p.bookPath,
      availability: p.soldOut ? "SoldOut" : undefined,
    },
    typicalAgeRange: "13-17",
    images: image ? [image.url] : undefined,
  })
}

export function programBreadcrumbSchema(p: ProgramConfig) {
  return breadcrumbSchema([...SUMMER_HUB_CRUMBS, { name: p.place, path: p.path }])
}
