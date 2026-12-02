// Sitewide facts used by meta tags and structured data. Everything here is
// stated somewhere on the site itself — don't add facts that aren't.
export const SITE_URL = "https://goodnoiseproject.com.au"
export const SITE_NAME = "Good Noise Project"
export const ORG_ID = `${SITE_URL}/#organization`

export const ORG = {
  name: SITE_NAME,
  // Home hero eyebrow + subline, verbatim.
  description:
    "Community music workshops in Perth. Inspiring young people to connect, create and find their voice through original music.",
  email: "dave@goodnoiseproject.com.au",
  telephone: "+61 413 626 240",
  // Stable (unhashed) URL in public/, so it never changes between builds.
  logo: `${SITE_URL}/favicon-512x512.png`,
  founder: "Dave Sonntag",
  // Every social profile linked from the site (header + footer).
  sameAs: ["https://www.instagram.com/goodnoiseau/"],
}

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: "Good Noise Project wordmark on black",
}

// Netlify serves every page from <path>/index.html and 301s the bare path to
// the trailing-slash form (/about -> /about/), so the trailing-slash URL is
// the one that actually returns 200. Canonicals, og:url, breadcrumbs and the
// sitemap all go through here so they can't disagree.
export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_URL}/`
  const [pathname, hash] = path.split("#")
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`
  return `${SITE_URL}${withSlash}${hash ? `#${hash}` : ""}`
}

// For files (images etc.), which must not get a trailing slash.
export function absoluteAssetUrl(src: string): string {
  return src.startsWith("http") ? src : `${SITE_URL}${src}`
}
