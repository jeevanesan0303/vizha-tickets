import Header from "@/components/header/Header";
import HeroSection from "@/components/hero/HeroSection";
import UpcomingEvents from "@/components/events/UpcomingEvents";
import FeaturedEvent from "@/components/home/FeaturedEvent";
import HowItWorks from "@/components/home/HowItWorks";
import AppPromotion from "@/components/home/AppPromotion";
import Testimonials from "@/components/testimonials/Testimonials";
import Footer from "@/components/footer/Footer";

/* ==========================================================
   VIZHATICKETS — HOMEPAGE
   Responsive customer-facing layout
   ========================================================== */

export default function HomePage() {
  return (
    <div
      className="
        vizha-home-page
        relative
        flex
        min-h-dvh
        w-full
        min-w-0
        flex-col
      "
    >
      {/* HEADER */}

      <Header />

      {/* MAIN HOMEPAGE CONTENT */}

      <main
        id="main-content"
        className="
          vizha-home-content
          relative
          w-full
          min-w-0
          flex-1
        "
      >
        {/* HERO SECTION */}

        <HeroSection />

        {/* UPCOMING EVENTS */}

        <UpcomingEvents />

        {/* FEATURED EVENT */}

        <FeaturedEvent />

        {/* HOW IT WORKS */}

        <HowItWorks />

        {/* MOBILE APP PROMOTION */}

        <AppPromotion />

        {/* CUSTOMER TESTIMONIALS */}

        <Testimonials />
      </main>

      {/* FOOTER */}

      <Footer />
    </div>
  );
}