// Post-build static-HTML snapshot. Runs after `vite build`: boots a local
// static server against dist/, visits every real route in a headless
// Chromium tab, waits for React to render + the per-page useEffect meta/
// JSON-LD to run, then writes the fully-resolved DOM to
// dist/<route>/index.html. Netlify serves these as physical files ahead of
// the SPA `/* -> /index.html` fallback in _redirects, so each route gets
// real static HTML (title, meta tags, body copy, JSON-LD) for crawlers,
// while the client-rendered app still boots normally on top for real users.
//
// Also writes, from the same ROUTES list:
//   - dist/app-shell.html: the untouched Vite index.html, served by
//     public/_redirects for the few client-only routes (booking/confirmation
//     pages, /admin) — dist/index.html itself becomes the home page snapshot.
//   - dist/404.html: the NotFound page, served with a real 404 status for
//     every other unknown URL.
//   - dist/sitemap.xml: every indexable route, trailing-slash URLs (the form
//     Netlify serves with a 200 — the bare path 301s to it).
// and fails the build if any page's JSON-LD doesn't parse.
//
// Chosen over vite-react-ssg / @prerenderer's puppeteer renderer because it
// needs zero changes to App.tsx's routing or main.tsx's render call, and
// `playwright` (used here) is already a project devDependency.
import { chromium } from "playwright"
import { createServer } from "node:http"
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, "..", "dist")
const PORT = 4173
const SITE_URL = "https://goodnoiseproject.com.au"

// Every real, indexable route — prerendered AND listed in the sitemap.
// Excludes: /admin/* (internal tool), the noindexed booking/confirmation
// pages (served from app-shell.html via public/_redirects — snapshotting the
// confirmation page would also fire a Purchase pixel), and routes gated off
// by SHOW_OCT_2026_CAMP / SHOW_SPRING_2026_PROGRAM / SHOW_FOR_SCHOOLS_PAGE.
// When a flag is switched back on, add its routes here — anything not
// prerendered and not in _redirects now gets a real 404.
const ROUTES = [
  "/",
  "/workshops",
  "/workshops/summer-holidays-2026-27",
  "/workshops/summer-holidays-2026-27/north-perth",
  "/workshops/summer-holidays-2026-27/cockburn",
  // "/for-schools" is in draft (SHOW_FOR_SCHOOLS_PAGE in src/content/featureFlags.ts).
  "/school-holiday-music-camp-perth",
  "/after-school-programs",
  "/after-school-programs/safety",
  "/after-school-programs/request",
  "/after-school-programs/contact",
  "/for-parents",
  "/stay-in-touch",
  "/about",
  "/about-the-project",
  "/contact",
  "/child-safety-policy",
  "/photography-policy",
  "/privacy",
]

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
}

function startServer() {
  const server = createServer(async (req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0])
    let filePath = path.join(distDir, urlPath)

    if (urlPath === "/" || !path.extname(urlPath)) {
      // SPA fallback: any extensionless path (a route, not an asset) gets
      // the pristine shell — not index.html, which is overwritten with the
      // home page snapshot partway through.
      filePath = path.join(distDir, "app-shell.html")
    }

    try {
      const data = await readFile(filePath)
      const ext = path.extname(filePath)
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream" })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end("Not found")
    }
  })

  return new Promise((resolve) => {
    server.listen(PORT, () => resolve(server))
  })
}

// Any JSON-LD block that doesn't parse fails the build.
function checkJsonLd(route, html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  const types = blocks.map((m) => {
    try {
      return JSON.parse(m[1])["@type"]
    } catch (err) {
      throw new Error(`Invalid JSON-LD on ${route}: ${err.message}`)
    }
  })
  return types.join(", ")
}

async function snapshot(page, route) {
  await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: "networkidle" })
  // Let mount-time useEffects (meta tags, JSON-LD, canonical) run.
  await page.waitForTimeout(150)
  return `<!doctype html>\n${await page.content()}`
}

function sitemapXml() {
  const urls = ROUTES.map((route) => {
    const loc = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}/`
    return `  <url>\n    <loc>${loc}</loc>\n  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
}

async function main() {
  if (!existsSync(distDir)) {
    throw new Error("dist/ not found — run `vite build` before prerendering.")
  }

  // Keep the pristine shell before the home snapshot overwrites index.html.
  await copyFile(path.join(distDir, "index.html"), path.join(distDir, "app-shell.html"))

  const server = await startServer()
  const browser = await chromium.launch()

  try {
    const page = await browser.newPage()
    // Snapshotting shouldn't count as visits in GA or the Meta pixel.
    await page.route(/googletagmanager\.com|google-analytics\.com|facebook\.net|facebook\.com/, (r) => r.abort())

    for (const route of ROUTES) {
      const html = await snapshot(page, route)
      const types = checkJsonLd(route, html)
      const outPath =
        route === "/"
          ? path.join(distDir, "index.html")
          : path.join(distDir, route.replace(/^\//, ""), "index.html")

      await mkdir(path.dirname(outPath), { recursive: true })
      await writeFile(outPath, html)
      console.log(`prerendered ${route} -> ${path.relative(distDir, outPath)}  [${types}]`)
    }

    // Root-relative asset URLs, so it works at any depth it's served from.
    const notFound = await snapshot(page, "/__prerender-404__")
    checkJsonLd("404", notFound)
    await writeFile(path.join(distDir, "404.html"), notFound)
    console.log("prerendered 404 -> 404.html")

    await writeFile(path.join(distDir, "sitemap.xml"), sitemapXml())
    console.log(`wrote sitemap.xml (${ROUTES.length} URLs)`)

    await page.close()
  } finally {
    await browser.close()
    server.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
