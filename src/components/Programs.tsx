import { Link } from "react-router-dom"
import PhotoImage from "./PhotoImage"
import Eyebrow from "./Eyebrow"
import { pillBaseStyles, pillSizeStyles, pillVariantStyles } from "./PillButton"
import programsPhoto from "../assets/images/after-school-hero-group.webp"

export default function Programs() {
  return (
    <section className="bg-brand">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-24">
        <Eyebrow tone="onBlue">Programs</Eyebrow>

        <h2 className="font-display max-w-2xl text-4xl leading-[0.98] text-white sm:text-5xl md:text-6xl">
          There's a Stage for Every Age.
        </h2>

        <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 md:text-lg">
          From a first song to a first time playing in a band, we want every
          young musician to have somewhere to make it happen.
        </p>

        <Link
          to="/workshops/"
          className="group relative mt-10 block overflow-hidden border-2 border-ink"
          aria-label="Explore Good Noise Project workshops"
        >
          <PhotoImage
            src={programsPhoto}
            alt="Dave Sonntag and a group of young musicians gathered in a jam room, holding guitars, a bass, saxophones and a microphone, smiling at the camera"
            aspect="aspect-[4/5] sm:aspect-[16/9] md:aspect-[21/9]"
            objectPosition="50% 40%"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent transition group-hover:from-ink/95"
            aria-hidden="true"
          />

          <span
            className={`absolute bottom-6 left-6 md:bottom-10 md:left-10 ${pillBaseStyles} ${pillSizeStyles.md} ${pillVariantStyles.onBlue} group-hover:bg-terracotta group-hover:text-white group-hover:border-terracotta`}
          >
            Explore workshops
            <span aria-hidden="true">&rarr;</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
