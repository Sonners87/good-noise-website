import { useEffect } from "react"
import { organizationSchema } from "../lib/seo/schema"

// Sitewide Organization JSON-LD, mounted once in App so every page (and every
// prerendered snapshot) carries it. Page-level markup references it by @id.
export default function SiteSchema() {
  useEffect(() => {
    if (document.head.querySelector('script[data-site-structured-data="organization"]')) return
    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.setAttribute("data-site-structured-data", "organization")
    script.textContent = JSON.stringify(organizationSchema())
    document.head.appendChild(script)
  }, [])
  return null
}
