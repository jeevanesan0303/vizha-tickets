
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Play,
  Sparkles,
  X,
} from "lucide-react";

/* ==========================================================
   VIZHATICKETS — FEATURED EVENT

   RESPONSIVE IMPROVEMENTS
   ----------------------------------------------------------
   - Mobile image-first layout
   - Responsive event artwork
   - Improved mobile typography
   - Readable event metadata
   - Full-width mobile booking button
   - Preserved desktop two-column layout
   - React Router compatibility
   - Accessible video popup
   - Reduced motion support
   ========================================================== */

/* ==========================================================
   FEATURED EVENT CONFIGURATION

   Replace these details with verified event data
   when the dynamic event system is connected.
   ========================================================== */

const featuredEvent = {
  title: "Jaffna Food Festival 2026",

  date: "18 Nov 2026",

  dateISO: "2026-11-18",

  location: "Jaffna Public Ground",

  time: "10:00 AM Onwards",

  description:
    "Experience an unforgettable food festival featuring local cuisine, music, cultural performances, family-friendly activities and more.",

  image: "/images/events/featured-event.png",

  href: "/events/jaffna-food-festival-2026",
};

/* ==========================================================
   VIDEO CONFIGURATION

   Example:
   "/videos/jaffna-food-festival-highlights.mp4"

   Keep null until an actual video is available.
   ========================================================== */

const FEATURED_VIDEO_URL: string | null = null;

/* ==========================================================
   MAIN COMPONENT
   ========================================================== */

export default function FeaturedEvent() {
  const reducedMotion =
    useReducedMotion() === true;

  /* ========================================================
     VIDEO POPUP STATE
     ======================================================== */

  const [videoOpen, setVideoOpen] =
    useState(false);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const playButtonRef =
    useRef<HTMLButtonElement>(null);

  const dialogRef =
    useRef<HTMLDivElement>(null);

  /* ========================================================
     VIDEO POPUP ACCESSIBILITY
     ======================================================== */

  useEffect(() => {
    if (!videoOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    const playButton = playButtonRef.current;

    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({
        preventScroll: true,
      });
    });

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      /* Close using Escape */

      if (event.key === "Escape") {
        event.preventDefault();
        setVideoOpen(false);
        return;
      }

      /* Keep keyboard focus inside the dialog */

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;

      if (!dialog) return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0
      );

      if (!focusableElements.length) return;

      const first = focusableElements[0];

      const last =
        focusableElements[
          focusableElements.length - 1
        ];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      } else if (
        !dialog.contains(document.activeElement)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.cancelAnimationFrame(frame);

      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      playButton?.focus({
        preventScroll: true,
      });
    };
  }, [videoOpen]);

  /* ========================================================
     COMPONENT RENDER
     ======================================================== */

  return (
    <>
      <section
        aria-labelledby="featured-event-title"
        className="
          relative
          isolate
          w-full
          min-w-0
          overflow-hidden
          bg-[#FFFAF2]

          py-9

          sm:py-12
          lg:py-16
        "
      >
        {/* ================================================
            DECORATIVE BACKGROUND
            ================================================ */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -bottom-27.5
            -left-25
            h-82.5
            w-82.5
            rounded-full
            bg-[#E8C996]/20
            blur-[85px]
          "
        />

        {/* ================================================
            MAIN CONTAINER
            ================================================ */}

        <div
          className="
            vizha-container
            relative
            z-10
            mx-auto
            min-w-0
          "
        >
          {/* ==============================================
              FEATURED EVENT CARD
              ============================================== */}

          <motion.div
            initial={
              reducedMotion
                ? false
                : {
                    opacity: 0,
                    y: 22,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative
              w-full
              min-w-0
              overflow-hidden
              rounded-[20px]
              border
              border-[#EADFCE]
              bg-[#FFF8ED]
              shadow-[0_10px_35px_rgba(82,51,18,0.07)]

              sm:rounded-[22px]
              lg:rounded-3xl
            "
          >
            {/* ============================================
                DECORATIVE CIRCLE
                ============================================ */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                -bottom-21.25
                left-[32%]
                hidden
                h-57.5
                w-57.5
                rounded-full
                border-22
                border-[#E4BD7E]/10

                lg:block
              "
            />

            {/* ============================================
                RESPONSIVE GRID

                Mobile:
                Image above event information.

                Desktop:
                Event information left.
                Event image right.
                ============================================ */}

            <div
              className="
                grid
                w-full
                min-w-0
                grid-cols-1

                lg:grid-cols-2
              "
            >
              {/* ==========================================
                  EVENT DETAILS
                  ========================================== */}

              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 12,
                      }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                }}
                className="
                  relative
                  z-10
                  order-2
                  flex
                  min-w-0
                  flex-col
                  justify-center

                  px-5
                  py-6

                  sm:px-9
                  sm:py-10

                  lg:order-1
                  lg:px-10
                  lg:py-12

                  xl:px-12
                  xl:py-14
                "
              >
                {/* ========================================
                    FEATURED EVENT LABEL
                    ======================================== */}

                <div
                  className="
                    mb-3
                    flex
                    min-w-0
                    items-center
                    gap-2

                    sm:mb-4
                    lg:mb-5
                    lg:gap-2.5
                  "
                >
                  <Sparkles
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="
                      shrink-0
                      text-[#B76A08]

                      lg:h-4
                      lg:w-4
                    "
                  />

                  <p
                    className="
                      text-[12px]
                      font-bold
                      uppercase
                      leading-relaxed
                      tracking-[0.14em]
                      text-[#A85F08]

                      lg:text-[11px]
                      lg:tracking-[0.19em]
                    "
                  >
                    Featured Event
                  </p>
                </div>

                {/* ========================================
                    EVENT HEADING
                    ======================================== */}

                <h2
                  id="featured-event-title"
                  className="
                    vizha-heading
                    max-w-155
                    min-w-0
                    text-[clamp(1.625rem,7vw,2rem)]
                    font-bold
                    leading-[1.2]
                    tracking-[-0.035em]
                    text-[#171717]
                    text-balance

                    sm:text-[36px]

                    lg:text-[clamp(2rem,3.1vw,3.1rem)]
                    lg:leading-[1.13]
                  "
                >
                  <span className="text-[#B76A08] lg:text-[#C9790B]">
                    Jaffna Food
                  </span>{" "}
                  Festival 2026
                </h2>

                {/* ========================================
                    EVENT METADATA
                    ======================================== */}

                <div
                  className="
                    mt-5
                    flex
                    min-w-0
                    flex-col
                    items-start
                    gap-3

                    sm:mt-6
                    sm:flex-row
                    sm:flex-wrap
                    sm:items-center
                    sm:gap-x-5

                    lg:mt-7
                  "
                >
                  {/* EVENT DATE */}

                  <div
                    className="
                      flex
                      min-w-0
                      items-center
                      gap-2.5
                      text-[14px]
                      font-medium
                      leading-relaxed
                      text-[#525252]

                      lg:gap-2
                      lg:text-[13px]
                    "
                  >
                    <CalendarDays
                      size={19}
                      strokeWidth={1.9}
                      aria-hidden="true"
                      className="
                        shrink-0
                        text-[#B76A08]

                        lg:h-4.25
                        lg:w-4.25
                        lg:text-[#C9790B]
                      "
                    />

                    <time
                      dateTime={featuredEvent.dateISO}
                    >
                      {featuredEvent.date}
                    </time>
                  </div>

                  {/* EVENT LOCATION */}

                  <div
                    className="
                      flex
                      min-w-0
                      items-center
                      gap-2.5
                      text-[14px]
                      font-medium
                      leading-relaxed
                      text-[#525252]

                      lg:gap-2
                      lg:text-[13px]
                    "
                  >
                    <MapPin
                      size={19}
                      strokeWidth={1.9}
                      aria-hidden="true"
                      className="
                        shrink-0
                        text-[#B76A08]

                        lg:h-4.25
                        lg:w-4.25
                        lg:text-[#C9790B]
                      "
                    />

                    <span className="min-w-0 wrap-break-word">
                      {featuredEvent.location}
                    </span>
                  </div>

                  {/* EVENT TIME */}

                  <div
                    className="
                      flex
                      min-w-0
                      items-center
                      gap-2.5
                      text-[14px]
                      font-medium
                      leading-relaxed
                      text-[#525252]

                      lg:gap-2
                      lg:text-[13px]
                    "
                  >
                    <Clock3
                      size={19}
                      strokeWidth={1.9}
                      aria-hidden="true"
                      className="
                        shrink-0
                        text-[#B76A08]

                        lg:h-4.25
                        lg:w-4.25
                        lg:text-[#C9790B]
                      "
                    />

                    <span>
                      {featuredEvent.time}
                    </span>
                  </div>
                </div>

                {/* ========================================
                    EVENT DESCRIPTION
                    ======================================== */}

                <p
                  className="
                    mt-5
                    max-w-137.5
                    text-[16px]
                    leading-[1.7]
                    text-[#565656]

                    sm:mt-6

                    lg:text-[14px]
                    lg:leading-[1.85]
                  "
                >
                  {featuredEvent.description}
                </p>

                {/* ========================================
                    BOOKING ACTION
                    ======================================== */}

                <div
                  className="
                    mt-6
                    flex
                    w-full
                    min-w-0
                    flex-wrap
                    items-center
                    gap-3

                    lg:mt-8
                  "
                >
                  <Link
                    to={featuredEvent.href}
                    aria-label={`Book tickets for ${featuredEvent.title}`}
                    className="
                      group
                      inline-flex
                      min-h-12.5
                      w-full
                      items-center
                      justify-center
                      gap-2.5
                      rounded-[11px]

                      bg-linear-to-r
                      from-[#A85F08]
                      via-[#B76A08]
                      to-[#A85F08]

                      px-5
                      py-3
                      text-[15px]
                      font-bold
                      text-white

                      shadow-[0_6px_18px_rgba(201,121,11,0.18)]

                      outline-none
                      touch-manipulation
                      transition-all
                      duration-300

                      hover:brightness-105
                      hover:shadow-[0_10px_22px_rgba(201,121,11,0.25)]

                      active:scale-[0.98]

                      focus-visible:ring-2
                      focus-visible:ring-[#C9790B]
                      focus-visible:ring-offset-4

                      motion-reduce:transform-none
                      motion-reduce:transition-none

                      sm:w-auto
                      sm:min-w-45

                      lg:min-h-12
                      lg:min-w-0
                      lg:px-7
                      lg:text-[13px]

                      lg:from-[#D4860B]
                      lg:via-[#C9790B]
                      lg:to-[#B76504]

                      motion-safe:lg:hover:-translate-y-0.5
                    "
                  >
                    <span>Book Tickets</span>

                    <ArrowRight
                      size={19}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="
                        shrink-0
                        transition-transform
                        duration-300

                        motion-safe:group-hover:translate-x-1
                        motion-reduce:transition-none

                        lg:h-4.25
                        lg:w-4.25
                      "
                    />
                  </Link>
                </div>
              </motion.div>

              {/* ==========================================
                  EVENT ARTWORK
                  ========================================== */}

              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        scale: 1.025,
                      }
                }
                whileInView={{
                  opacity: 1,
                  scale: 1,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.75,
                }}
                className="
                  group
                  relative
                  isolate
                  order-1
                  aspect-16/10
                  w-full
                  min-w-0
                  overflow-hidden
                  bg-[#24170C]

                  sm:aspect-video

                  lg:order-2
                  lg:aspect-auto
                  lg:min-h-102.5
                "
              >
                {/* ========================================
                    FEATURED EVENT IMAGE

                    Native image element for React + Vite.
                    ======================================== */}

                <img
                  src={featuredEvent.image}
                  alt={`${featuredEvent.title} promotional artwork`}
                  loading="lazy"
                  decoding="async"
                  className="
                    absolute
                    inset-0
                    h-full
                    w-full

                    object-contain
                    object-center

                    transition-transform
                    duration-700
                    ease-out

                    lg:object-cover

                    motion-safe:lg:group-hover:scale-[1.025]

                    motion-reduce:transform-none
                    motion-reduce:transition-none
                  "
                />

                {/* ========================================
                    CINEMATIC IMAGE OVERLAY

                    Desktop only, so mobile poster text
                    remains clear.
                    ======================================== */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    hidden

                    bg-linear-to-r
                    from-black/10
                    via-transparent
                    to-black/20

                    lg:block
                  "
                />

                {/* SOFT BOTTOM SHADE */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    hidden

                    bg-linear-to-t
                    from-black/15
                    via-transparent
                    to-transparent

                    lg:block
                  "
                />

                {/* ========================================
                    VIDEO PLAY BUTTON

                    Only displayed when a real video
                    URL is configured.
                    ======================================== */}

                {FEATURED_VIDEO_URL && (
                  <button
                    ref={playButtonRef}
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    aria-label="Watch featured event highlights"
                    aria-haspopup="dialog"
                    aria-expanded={videoOpen}
                    className="
                      group/play
                      absolute
                      left-1/2
                      top-1/2
                      z-20
                      flex
                      -translate-x-1/2
                      -translate-y-1/2
                      flex-col
                      items-center
                      gap-2.5
                      rounded-xl

                      outline-none
                      touch-manipulation

                      focus-visible:ring-2
                      focus-visible:ring-[#F0A13A]
                      focus-visible:ring-offset-4

                      lg:gap-3
                    "
                  >
                    {/* GOLD OUTER RING */}

                    <span
                      className="
                        relative
                        flex
                        h-16
                        w-16
                        items-center
                        justify-center
                        rounded-full

                        border
                        border-[#F4C374]/65

                        bg-black/45
                        shadow-[0_8px_28px_rgba(0,0,0,0.25)]
                        backdrop-blur-md

                        transition-all
                        duration-300

                        group-hover/play:border-[#F4C374]
                        group-hover/play:bg-[#C9790B]/90

                        motion-safe:group-hover/play:scale-110
                        motion-reduce:transition-none

                        lg:h-19
                        lg:w-19
                      "
                    >
                      <span
                        aria-hidden="true"
                        className="
                          absolute
                          inset-1.5
                          rounded-full
                          border
                          border-white/25
                        "
                      />

                      <Play
                        size={25}
                        strokeWidth={1.7}
                        fill="currentColor"
                        aria-hidden="true"
                        className="
                          relative
                          ml-1
                          text-white

                          lg:h-6.5
                          lg:w-6.5
                        "
                      />
                    </span>

                    {/* WATCH HIGHLIGHTS LABEL */}

                    <span
                      className="
                        whitespace-nowrap
                        rounded-full
                        border
                        border-white/15
                        bg-black/70
                        px-4
                        py-2
                        text-[13px]
                        font-semibold
                        text-white
                        shadow-lg
                        backdrop-blur-md

                        lg:text-[11px]
                      "
                    >
                      Watch Highlights
                    </span>
                  </button>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================================================
          FEATURED EVENT VIDEO MODAL

          Rendered through a portal to avoid conflicts
          with parent overflow and stacking contexts.
          ================================================== */}

      {FEATURED_VIDEO_URL &&
        videoOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="presentation"
            className="
              fixed
              inset-0
              z-9999
              flex
              items-center
              justify-center
              overflow-y-auto
              overscroll-contain
              bg-black/85

              px-3
              py-4

              backdrop-blur-md

              sm:px-6
              sm:py-8
            "
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                setVideoOpen(false);
              }
            }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="featured-video-title"
              className="
                relative
                flex
                max-h-[90dvh]
                w-full
                max-w-250
                min-w-0
                flex-col
                overflow-y-auto
                rounded-[18px]
                border
                border-white/15
                bg-[#111111]
                p-3

                shadow-[0_25px_90px_rgba(0,0,0,0.55)]

                sm:p-4
              "
            >
              {/* ========================================
                  VIDEO MODAL HEADER
                  ======================================== */}

              <div
                className="
                  mb-3
                  flex
                  shrink-0
                  min-w-0
                  items-center
                  justify-between
                  gap-3
                "
              >
                <div className="min-w-0">
                  <p
                    className="
                      text-[12px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-[#FFAD26]
                    "
                  >
                    Featured Event
                  </p>

                  <h3
                    id="featured-video-title"
                    className="
                      mt-1
                      text-[16px]
                      font-semibold
                      leading-snug
                      text-white

                      sm:text-[18px]
                    "
                  >
                    Event Highlights
                  </h3>
                </div>

                {/* CLOSE BUTTON */}

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  aria-label="Close video"
                  className="
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-full

                    border
                    border-white/25
                    bg-white/10
                    text-white

                    touch-manipulation
                    transition-colors

                    hover:bg-white/20

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#F0A13A]
                  "
                >
                  <X
                    size={22}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* ========================================
                  VIDEO PLAYER
                  ======================================== */}

              <video
                src={FEATURED_VIDEO_URL}
                controls
                autoPlay
                playsInline
                preload="metadata"
                tabIndex={0}
                aria-label={`${featuredEvent.title} highlights`}
                className="
                  aspect-video
                  max-h-[70dvh]
                  w-full
                  min-w-0
                  rounded-xl
                  bg-black
                  object-contain
                "
              >
                Your browser does not support
                HTML5 video.
              </video>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
