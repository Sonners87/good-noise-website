import actBelongCommitLogo from "../assets/logo/partners/act-belong-commit-black.png"
import { imageSize } from "../lib/imageSize"

// Copy follows the Act Belong Commit® style guide: name written in full with
// ®, never "ABC"; URL shown without "www". The trademarked slogan lines
// ("Do something." etc.) are deliberately not quoted, so no ™ is needed.
const pairs = [
  {
    abc: "Act",
    ours: "Create",
    body: "Pick up an instrument, play, and get out of your own head.",
  },
  {
    abc: "Belong",
    ours: "Connect",
    body: "Jam, form bands and find people who love what you love.",
  },
  {
    abc: "Commit",
    ours: "Capture",
    body: "Write your own songs, keep your ideas and build real confidence.",
  },
]

export default function ActBelongCommitPartnership() {
  return (
    <section className="border-b border-ink/10 bg-cream">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div>
            <span className="gn-eyebrow text-[var(--gn-ink)]">Our partnership</span>
            <h2 className="font-display mt-4 max-w-3xl text-4xl leading-[1.05] text-ink sm:text-5xl">
              Making Music Is Good for You.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/80 md:text-lg">
              Good Noise Project is a proud partner of Act Belong Commit®,
              Australia's longest-running mental health promotion campaign. Its
              message (stay active, stay connected, do something that matters)
              is what happens when young people get in a room and make music
              together.
            </p>
          </div>

          <a
            href="https://actbelongcommit.org.au"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-[128px] justify-self-start md:w-[150px] md:justify-self-end"
          >
            <img
              src={actBelongCommitLogo}
              alt="Act Belong Commit®"
              {...imageSize(actBelongCommitLogo)}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </a>
        </div>

        <div className="mt-12 grid grid-cols-1 border-t border-ink/15 md:grid-cols-3">
          {pairs.map((p) => (
            <div
              key={p.abc}
              className="border-b border-ink/15 py-8 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
            >
              <p className="font-mono text-[12.5px] tracking-wide text-ink/60">
                {p.abc}
              </p>
              <h3 className="font-display mt-3 text-xl text-ink">{p.ours}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/75">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
