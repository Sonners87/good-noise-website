import { Link } from "react-router-dom"
import ExitPopup, { NearlySoldOutTag } from "./ExitPopup"
import { programs, type ProgramConfig } from "../content/programs"

// Exit popup on the two summer 2026–27 program pages: someone leaving one
// program's page is most often leaving because the dates don't work, so it
// offers the other program. Accent colour follows the program being offered
// (orange North Perth, blue Cockburn), not the page it's on — so ProgramPage
// mounts this outside its .gn-theme-blue wrapper.

const COPY: Record<string, { heading: string; body: string }> = {
  // Shown on the North Perth page.
  cockburn: {
    heading: "Can't make December?",
    body: "Three days in Cockburn, 11–13 January. Write a song, then record it track by track.",
  },
  // Shown on the Cockburn page.
  "north-perth": {
    heading: "Can't do January?",
    body: "Two days in North Perth, 21–22 December.",
  },
}

export default function ProgramCrossSellPopup({ current }: { current: ProgramConfig }) {
  const other = Object.values(programs).find((p) => p.slug !== current.slug)
  // No point cross-selling a program that's full.
  if (!other || other.soldOut || Date.parse(other.startISO) <= Date.now()) return null
  const copy = COPY[other.slug]
  if (!copy) return null

  const blue = other.theme === "blue"
  const headingId = `cross-sell-popup-heading-${other.slug}`

  return (
    <div className={blue ? "gn-theme-blue" : undefined}>
      <ExitPopup
        storageKey={`gn-cross-sell-popup-dismissed-${current.slug}`}
        headingId={headingId}
        // Paper, not the accent: these pages' own backgrounds are the
        // orange/blue accents, which would swallow an accent shadow.
        className="shadow-[6px_6px_0_0_var(--gn-paper)]"
      >
        {(dismiss) => (
          <>
            {other.nearlySoldOut ? (
              <NearlySoldOutTag className="mr-10" />
            ) : (
              <span className="gn-eyebrow mr-10 text-[var(--gn-acid)]">Also these holidays</span>
            )}

            <h2
              id={headingId}
              className="font-display mt-3 pr-8 text-[1.9rem] leading-none text-white sm:text-[2.1rem]"
            >
              {current.soldOut ? "Missed out on this one?" : copy.heading}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--gn-paper)]/80">
              {copy.body}
              {other.nearlySoldOut && " Only a few spots left."}
            </p>

            <Link
              to={other.path}
              onClick={dismiss}
              className="gn-btn-primary mt-5 block w-full text-center text-sm"
            >
              See {other.place} &rarr;
            </Link>
          </>
        )}
      </ExitPopup>
    </div>
  )
}
