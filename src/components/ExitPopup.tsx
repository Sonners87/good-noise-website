import { useEffect, useRef, useState, type ReactNode } from "react"
import { hasCheckoutStarted } from "../lib/bookingIntent"

// Shared shell for the summer 2026–27 exit popups (SummerJamExitPopup
// sitewide, ProgramCrossSellPopup on the two program pages). Same behaviour
// as WorkshopStayInLoopPopup: a corner card with no backdrop, opened once by
// exit intent and never again on this device after it's closed or clicked
// through. The difference is the mobile trigger — these live on pages with
// no single CTA anchor to observe, so it's scroll depth instead.

// Desktop: pointer leaves through the top of the viewport. Touch: the
// visitor has scrolled past this fraction of the page and is still there
// SETTLE_MS later (so a fast flick to the footer doesn't trip it).
const SCROLL_DEPTH = 0.5
const SETTLE_MS = 1500

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1"
  } catch {
    return false
  }
}

function writeFlag(key: string): void {
  try {
    localStorage.setItem(key, "1")
  } catch {
    // Storage blocked — the visitor may be asked again, the harmless direction.
  }
}

type Props = {
  /** localStorage key recording "closed or clicked through". */
  storageKey: string
  /** id of the popup's heading, for aria-labelledby. */
  headingId: string
  /** Extra classes on the card, e.g. a theme class or shadow colour. */
  className?: string
  /** `dismiss` records the flag and closes — call it from CTA clicks too. */
  children: (dismiss: () => void) => ReactNode
}

export default function ExitPopup({ storageKey, headingId, className = "", children }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const hasFired = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const lastFocusedRef = useRef<Element | null>(null)

  useEffect(() => {
    if (readFlag(storageKey) || hasCheckoutStarted()) return

    let settleTimer: number | undefined

    const open = () => {
      if (hasFired.current) return
      hasFired.current = true
      lastFocusedRef.current = document.activeElement
      setIsOpen(true)
    }

    const handleMouseOut = (event: MouseEvent) => {
      if (event.relatedTarget) return
      // A fast flick toward the tabs can report its last position a few
      // pixels inside the viewport, so allow a small band at the top.
      if (event.clientY > 10) return
      open()
    }

    const handleScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const deepEnough = scrollable > 0 && window.scrollY / scrollable >= SCROLL_DEPTH
      if (!deepEnough) {
        window.clearTimeout(settleTimer)
        settleTimer = undefined
        return
      }
      if (settleTimer === undefined) settleTimer = window.setTimeout(open, SETTLE_MS)
    }

    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    if (hasFinePointer) {
      document.addEventListener("mouseout", handleMouseOut)
    } else {
      window.addEventListener("scroll", handleScroll, { passive: true })
    }

    return () => {
      document.removeEventListener("mouseout", handleMouseOut)
      window.removeEventListener("scroll", handleScroll)
      window.clearTimeout(settleTimer)
    }
  }, [storageKey])

  useEffect(() => {
    if (!isOpen) return
    panelRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
    // dismiss is stable enough for this listener's lifetime (it only closes).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  function dismiss() {
    writeFlag(storageKey)
    setIsOpen(false)
    const previous = lastFocusedRef.current
    if (previous instanceof HTMLElement) previous.focus()
  }

  if (!isOpen) return null

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={headingId}
      tabIndex={-1}
      className={`gn-popup-panel gn-popup-enter fixed right-4 bottom-4 left-4 z-50 border-2 border-[var(--gn-paper)] bg-[var(--gn-ink)] p-6 text-[var(--gn-paper)] sm:left-auto sm:right-6 sm:bottom-6 sm:w-[26rem] sm:p-7 ${className}`}
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center border-2 border-[var(--gn-paper)] text-[var(--gn-paper)] transition hover:border-[var(--gn-acid)] hover:text-[var(--gn-acid)]"
      >
        <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {children(dismiss)}
    </div>
  )
}

/** The tilted NEARLY SOLD OUT label, shared by every summer promo. */
export function NearlySoldOutTag({ className = "", label = "Nearly sold out" }: { className?: string; label?: string }) {
  return (
    <span
      className={`inline-block -rotate-3 border-2 border-[var(--gn-ink)] bg-[var(--gn-acid)] px-2 py-0.5 font-[family-name:var(--gn-font-util)] text-[10px] font-bold tracking-[0.1em] text-[var(--gn-ink)] uppercase sm:text-[11px] ${className}`}
    >
      {label}
    </span>
  )
}
