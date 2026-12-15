import { Link } from "react-router-dom"
import { HUB_PATH, northPerth, cockburn, type ProgramConfig } from "../content/programs"

// Homepage "signups open" ticker for the summer 2026–27 programs, above the
// nav. The whole strip is one link to the summer hub. Scrolls via
// .gn-ticker-track (index.css), which sits still under prefers-reduced-motion
// and pauses on hover/focus.
//
// Schedule (Perth time, so it flips at local midnight):
//   until 21 Dec 2026  — both programs
//   21 Dec – 11 Jan    — Cockburn only (North Perth is under way)
//   from 12 Jan 2027   — ticker gone (Cockburn is on its second day)
// main.tsx uses createRoot (no hydration), so this runs fresh in every
// visitor's browser. The prerendered homepage snapshot still holds whatever
// was true at build time, which only crawlers and the instant before JS
// loads will see; the next deploy after a cut-over refreshes it.
const NORTH_PERTH_OFF = Date.parse("2026-12-21T00:00:00+08:00")
const TICKER_OFF = Date.parse("2027-01-12T00:00:00+08:00")

function label(p: ProgramConfig) {
  const status = p.soldOut ? " — sold out" : p.nearlySoldOut ? " — nearly sold out" : ""
  return `${p.place} ${p.shortDates}${status}`
}

function currentItems(now: number): string[] | null {
  if (now >= TICKER_OFF) return null
  const shown = now >= NORTH_PERTH_OFF ? [cockburn] : [northPerth, cockburn]
  return ["Summer Jam signups open", ...shown.map(label)]
}

function Group({ items }: { items: string[] }) {
  return (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      {items.map((text) => (
        <span key={text} className="flex items-center">
          <span className="px-6 md:px-8">{text}</span>
          <span className="h-2 w-2 bg-[var(--gn-ink)] md:h-2.5 md:w-2.5" />
        </span>
      ))}
    </span>
  )
}

export default function SummerTicker() {
  const items = currentItems(Date.now())
  if (!items) return null

  return (
    <Link
      to={`${HUB_PATH}/`}
      aria-label={`Summer Jam signups open: ${items.slice(1).join(", ")}. See the programs.`}
      className="gn-ticker-link relative z-30 block overflow-hidden border-b-2 border-[var(--gn-ink)] bg-[var(--gn-acid)] py-3 font-[family-name:var(--gn-font-util)] text-sm font-bold tracking-[0.06em] whitespace-nowrap text-[var(--gn-ink)] uppercase md:py-3.5 md:text-lg"
    >
      {/* Two identical halves; the track slides left by exactly one half and
          loops, so the seam never shows. Each half holds the group three
          times so it's wider than any viewport, even once it's down to
          Cockburn alone. */}
      <span className="gn-ticker-track flex w-max">
        {Array.from({ length: 6 }, (_, i) => (
          <Group key={i} items={items} />
        ))}
      </span>
    </Link>
  )
}
