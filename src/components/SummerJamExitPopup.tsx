import { Link, useLocation } from "react-router-dom"
import ExitPopup, { NearlySoldOutTag } from "./ExitPopup"
import { HUB_PATH, northPerth, cockburn } from "../content/programs"

// Sitewide exit popup for the summer 2026–27 Jam programs. Mounted once in
// App and hidden on the summer hub and everything under it (both program
// pages, their booking and confirmation pages) — those pages either are the
// destination or have their own popup (ProgramCrossSellPopup). Also off the
// admin pages.
//
// Each program drops out of the popup once it has started, and the popup
// disappears entirely once both have, so it can't go stale over summer.

const STORAGE_KEY = "gn-summer-jam-exit-popup-dismissed"
const HEADING_ID = "summer-jam-exit-popup-heading"

export default function SummerJamExitPopup() {
  const { pathname } = useLocation()
  if (pathname.startsWith(HUB_PATH) || pathname.startsWith("/admin")) return null

  const now = Date.now()
  const upcoming = [northPerth, cockburn].filter((p) => Date.parse(p.startISO) > now)
  if (upcoming.length === 0) return null

  return (
    <ExitPopup storageKey={STORAGE_KEY} headingId={HEADING_ID} className="shadow-[6px_6px_0_0_var(--gn-pink)]">
      {(dismiss) => (
        <>
          <span className="gn-eyebrow mr-10 text-[var(--gn-acid)]">Summer holidays · Ages 13–17</span>

          <h2
            id={HEADING_ID}
            className="font-display mt-3 pr-8 text-[1.9rem] leading-none text-white sm:text-[2.1rem]"
          >
            Summer Jam Programs
          </h2>
          <p className="mt-2 hidden text-[15px] leading-relaxed text-[var(--gn-paper)]/80 sm:block">
            Write an original song with a room full of young musos.
          </p>

          <ul className="mt-5 flex flex-col gap-2.5">
            {upcoming.map((p) => (
              <li
                key={p.slug}
                className="relative flex items-baseline justify-between border-2 border-[var(--gn-paper)] px-4 py-3"
              >
                <span className="font-display text-xl text-white sm:text-[1.4rem]">{p.place}</span>
                <span className="font-[family-name:var(--gn-font-util)] text-xs font-bold uppercase sm:text-[13px]">
                  {p.shortDates}
                </span>
                {(p.soldOut || p.nearlySoldOut) && (
                  <NearlySoldOutTag
                    className="absolute -top-3 -right-2"
                    label={p.soldOut ? "Sold out" : undefined}
                  />
                )}
              </li>
            ))}
          </ul>

          <Link
            to={`${HUB_PATH}/`}
            onClick={dismiss}
            className="gn-btn-primary mt-5 block w-full text-center text-sm"
          >
            See the programs &rarr;
          </Link>
        </>
      )}
    </ExitPopup>
  )
}
