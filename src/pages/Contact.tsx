import PageHero from "../components/PageHero"
import Footer from "../components/Footer"
import ContactForm from "../components/ContactForm"
import StayInLoop from "../components/StayInLoop"
import { usePageSeo } from "../lib/seo/usePageSeo"

export default function Contact() {
  usePageSeo({
    title: "Contact Us | Good Noise Project",
    description:
      "Get in touch with Good Noise Project in Perth about workshops, bookings or anything else. No question's too small, and getting in touch doesn't commit you.",
    path: "/contact/",
  })

  return (
    <>
      <PageHero>
        <h1 className="font-display text-4xl leading-[0.98] text-white sm:text-5xl md:text-6xl">
          Contact
        </h1>
        <p className="font-body font-semibold mt-4 text-terracotta text-base md:text-lg">
          Still have questions?
        </p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
          Reach out — no question's too small, and getting in touch
          doesn't commit you to anything.
        </p>

        <ContactForm />
      </PageHero>

      <StayInLoop source="stay-in-loop-block" />
      <Footer />
    </>
  )
}
