// One hook per page for everything search engines and social previews read:
// <title>, meta description, self-referencing canonical, Open Graph + Twitter
// tags, robots, and the page's JSON-LD blocks. scripts/prerender.mjs snapshots
// the result into static HTML at build time.
//
//   usePageSeo({
//     title: "Contact | Good Noise Project",
//     description: "…",
//     path: "/contact",
//     schema: [breadcrumbSchema([...])],
//   })
import { useEffect } from "react"
import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteAssetUrl, absoluteUrl } from "./site"

export type PageSeo = {
  title: string
  description: string
  /** Route path, e.g. "/workshops". Canonical + og:url are built from it.
      Omit only on the 404 page, which has no URL of its own to point at. */
  path?: string
  /** Social preview image. Defaults to the sitewide og-image.png. */
  image?: { url: string; width?: number; height?: number; alt?: string }
  /** Keep the page out of search results (booking, confirmation, 404). */
  noindex?: boolean
  /** JSON-LD payloads, one <script> block each. */
  schema?: Record<string, unknown>[]
}

// Same attribute the older helpers in lib/pageMeta.ts use, so a page built
// with either one clears the other's blocks on client-side navigation.
const PAGE_SCHEMA_ATTR = "data-page-structured-data"

function upsertMeta(attr: "name" | "property", key: string, content: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (content === undefined) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertCanonical(href: string | undefined) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (href === undefined) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("link")
    el.rel = "canonical"
    document.head.appendChild(el)
  }
  el.href = href
}

function clearPageSchema() {
  document.head.querySelectorAll(`script[${PAGE_SCHEMA_ATTR}="true"]`).forEach((n) => n.remove())
}

export function applyPageSeo(seo: PageSeo) {
  const url = seo.path === undefined ? undefined : absoluteUrl(seo.path)
  const image = seo.image ?? DEFAULT_OG_IMAGE
  const imageUrl = absoluteAssetUrl(image.url)

  document.title = seo.title
  upsertMeta("name", "description", seo.description)
  upsertMeta("name", "robots", seo.noindex ? "noindex" : undefined)
  upsertCanonical(url)

  upsertMeta("property", "og:type", "website")
  upsertMeta("property", "og:site_name", SITE_NAME)
  upsertMeta("property", "og:locale", "en_AU")
  upsertMeta("property", "og:title", seo.title)
  upsertMeta("property", "og:description", seo.description)
  upsertMeta("property", "og:url", url)
  upsertMeta("property", "og:image", imageUrl)
  upsertMeta("property", "og:image:width", image.width?.toString())
  upsertMeta("property", "og:image:height", image.height?.toString())
  upsertMeta("property", "og:image:alt", image.alt)
  upsertMeta("name", "twitter:card", "summary_large_image")
  upsertMeta("name", "twitter:title", seo.title)
  upsertMeta("name", "twitter:description", seo.description)
  upsertMeta("name", "twitter:image", imageUrl)
  upsertMeta("name", "twitter:image:alt", image.alt)

  clearPageSchema()
  seo.schema?.forEach((payload) => {
    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.setAttribute(PAGE_SCHEMA_ATTR, "true")
    script.textContent = JSON.stringify(payload)
    document.head.appendChild(script)
  })
}

export function usePageSeo(seo: PageSeo) {
  // Serialised so callers can pass inline objects without re-running every render.
  const key = JSON.stringify(seo)
  useEffect(() => {
    applyPageSeo(JSON.parse(key) as PageSeo)
    return () => {
      // Page-specific bits mustn't leak onto the next page if it sets none.
      upsertMeta("name", "robots", undefined)
      clearPageSchema()
    }
  }, [key])
}
