import { useState, type FormEvent } from "react"
import { submitNetlifyForm } from "../lib/submitNetlifyForm"

// Waitlist for a sold-out program. Its own "waitlist" Netlify form so these
// don't get mixed into general subscribers, tagged by `source`. Keep the
// static hidden duplicate in index.html in sync with the fields below.

const FIELDS = [
  { name: "firstName", label: "First name", type: "text", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", type: "text", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
]

export default function WaitlistForm({ source }: { source: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle")

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    setStatus("sending")

    try {
      await submitNetlifyForm(form)
    } catch {
      setStatus("error")
      return
    }
    setStatus("done")

    // The Netlify submission above is the waitlist record. The mailing list
    // add is a bonus, so its failure doesn't tell anyone to try again.
    fetch("/.netlify/functions/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.get("email"),
        name: data.get("firstName"),
        lastName: data.get("lastName"),
      }),
    }).catch(() => {})
  }

  if (status === "done") {
    return (
      <p className="font-body font-semibold text-ink">
        You're on the waitlist. We'll be in touch if a spot opens up.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} name="waitlist" data-netlify="true" className="text-left">
      <input type="hidden" name="form-name" value="waitlist" />
      <input type="hidden" name="source" value={source} />

      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => (
          <label
            key={field.name}
            className={`flex flex-col gap-1 ${
              field.type === "text" ? "" : "col-span-2 sm:col-span-1"
            }`}
          >
            <span className="font-body text-xs font-semibold tracking-wide text-ink/70">
              {field.label}
            </span>
            <input
              required
              type={field.type}
              name={field.name}
              autoComplete={field.autoComplete}
              className="w-full min-w-0 border-2 border-ink bg-cream px-3 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="gn-btn-primary gn-btn-acid-on-ink mt-5 w-full text-center text-sm"
      >
        Join the waitlist &rarr;
      </button>

      {status === "error" && (
        <p className="mt-3 text-sm font-semibold text-terracotta">
          Something went wrong — please try again.
        </p>
      )}
    </form>
  )
}
