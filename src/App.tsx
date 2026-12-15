import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import ScrollToTop from "./components/ScrollToTop"
import SiteSchema from "./components/SiteSchema"
import SummerJamExitPopup from "./components/SummerJamExitPopup"
import Home from "./pages/Home"
import Workshops from "./pages/Workshops"
import WorkshopDetail from "./pages/WorkshopDetail"
import SummerHolidaysHub from "./pages/SummerHolidaysHub"
import ProgramPage from "./pages/ProgramPage"
import ProgramBook from "./pages/ProgramBook"
import ProgramConfirmed from "./pages/ProgramConfirmed"
import Book from "./pages/Book"
import BookingConfirmed from "./pages/BookingConfirmed"
import BookingOctCamp from "./pages/BookingOctCamp"
import HolidayCamps from "./pages/HolidayCamps"
import SchoolHolidayMusicCamp from "./pages/SchoolHolidayMusicCamp"
import AfterSchoolPrograms from "./pages/AfterSchoolPrograms"
import AfterSchoolSafety from "./pages/AfterSchoolSafety"
import AfterSchoolRequest from "./pages/AfterSchoolRequest"
import AfterSchoolContact from "./pages/AfterSchoolContact"
import ForParents from "./pages/ForParents"
import About from "./pages/About"
import AboutTheProject from "./pages/AboutTheProject"
import Contact from "./pages/Contact"
import StayInTouch from "./pages/StayInTouch"
import ChildSafetyPolicy from "./pages/ChildSafetyPolicy"
import PhotographyPolicy from "./pages/PhotographyPolicy"
import Privacy from "./pages/Privacy"
import ShootSheet from "./pages/admin/ShootSheet"
import NotFound from "./pages/NotFound"
import { SHOW_FOR_SCHOOLS_PAGE, SHOW_OCT_2026_CAMP, SHOW_SPRING_2026_PROGRAM } from "./content/featureFlags"

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <SiteSchema />
      <div className="overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/workshops" element={<Workshops />} />
          <Route path="/workshops/summer-holidays-2026-27" element={<SummerHolidaysHub />} />
          <Route path="/workshops/summer-holidays-2026-27/:program" element={<ProgramPage />} />
          <Route path="/workshops/summer-holidays-2026-27/:program/book" element={<ProgramBook />} />
          <Route path="/workshops/summer-holidays-2026-27/:program/confirmed" element={<ProgramConfirmed />} />
          <Route path="/workshops/:slug" element={<WorkshopDetail />} />
          {/* 2026 Spring Holidays program is paused — see
              SHOW_SPRING_2026_PROGRAM in content/featureFlags.ts. Flip it to
              `true` to restore these three routes. */}
          {SHOW_SPRING_2026_PROGRAM && (
            <Route path="/book-2026-spring-holidays" element={<Book />} />
          )}
          {/* Standalone SEO landing page targeting "school holiday music
              camp" + variations, geo-tagged to Perth — not in primary nav,
              linked from search. Evergreen: it features whichever program is
              next (src/data/upcomingProgram.ts), so it's never paused. */}
          <Route path="/school-holiday-music-camp-perth" element={<SchoolHolidayMusicCamp />} />
          {SHOW_SPRING_2026_PROGRAM && (
            <Route path="/booking-confirmed-2026-spring" element={<BookingConfirmed />} />
          )}
          {/* October 2026 camp is paused — see SHOW_OCT_2026_CAMP in
              content/featureFlags.ts. Flip it to `true` to restore this
              route (and the /holiday-camps route below) without touching
              any other code. */}
          {SHOW_OCT_2026_CAMP && (
            <Route path="/booking-oct-camp" element={<BookingOctCamp />} />
          )}
          {/* Standalone flyer/QR-code landing page — not linked from primary nav. */}
          {SHOW_OCT_2026_CAMP && (
            <Route path="/holiday-camps" element={<HolidayCamps />} />
          )}
          {/* In-School program: moved out of the Workshops pillar page and
              off the generic /workshops/:slug route onto its own top-level
              URL, reusing WorkshopDetail's rendering against a fixed slug. */}
          {/* Draft: see SHOW_FOR_SCHOOLS_PAGE in content/featureFlags.ts. While it's
              off, old links land on the after-school page instead. */}
          <Route
            path="/for-schools"
            element={
              SHOW_FOR_SCHOOLS_PAGE ? (
                <WorkshopDetail slug="in-school-songwriting" />
              ) : (
                <Navigate to="/after-school-programs/" replace />
              )
            }
          />
          <Route path="/after-school-programs" element={<AfterSchoolPrograms />} />
          <Route path="/after-school-programs/safety" element={<AfterSchoolSafety />} />
          <Route path="/after-school-programs/request" element={<AfterSchoolRequest />} />
          <Route path="/after-school-programs/contact" element={<AfterSchoolContact />} />
          <Route path="/for-parents" element={<ForParents />} />
          <Route path="/stay-in-touch" element={<StayInTouch />} />
          <Route path="/about" element={<About />} />
          <Route path="/about-the-project" element={<AboutTheProject />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/child-safety-policy" element={<ChildSafetyPolicy />} />
          <Route path="/photography-policy" element={<PhotographyPolicy />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/admin/shoot-sheet" element={<ShootSheet />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {/* Hides itself on the summer hub, program pages and admin. */}
      <SummerJamExitPopup />
    </BrowserRouter>
  )
}

export default App
