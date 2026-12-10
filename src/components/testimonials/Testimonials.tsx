
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  TouchEvent,
} from "react";

import { createPortal } from "react-dom";

import {
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  MessageSquareHeart,
  Star,
  X,
  Send,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import { testimonials } from "@/data/testimonials";
import TestimonialCard from "./TestimonialCard";

/* ==========================================================
   VIZHATICKETS â€” TESTIMONIALS

   RESPONSIVE IMPROVEMENTS
   ----------------------------------------------------------
   - One testimonial on mobile
   - Two testimonials on tablet
   - Three testimonials on desktop
   - Automatic rotation every three seconds
   - Mobile swipe navigation
   - Pagination dots
   - Previous and next controls
   - Automatic right-to-left rotation
   - Full-width mobile feedback button
   - Responsive feedback popup
   - Accessible keyboard navigation
   - Reduced motion support
   ========================================================== */

/* ==========================================================
   CONFIGURATION
   ========================================================== */

const TESTIMONIALS_BACKGROUND =
  "/images/testimonials/testimonials-newsletter-bg.png";

const CAROUSEL_INTERVAL = 3000;

const SWIPE_THRESHOLD = 45;

const RATING_LABELS = [
  "",
  "Poor",
  "Fair",
  "Good",
  "Very Good",
  "Excellent",
];

const FORM_CONTROL_CLASS = `
  w-full
  min-w-0
  rounded-xl
  border
  border-[#E9DFD2]
  bg-[#FCFAF7]
  px-4
  text-[16px]
  text-[#171717]
  outline-none

  transition-[border-color,background-color,box-shadow]
  duration-200

  placeholder:text-[#888888]

  focus:border-[#D98525]
  focus:bg-white
  focus:ring-2
  focus:ring-[#D98525]/15

  sm:text-sm
`;

const NAVIGATION_BUTTON_CLASS = `
  flex
  h-11
  w-11
  shrink-0
  items-center
  justify-center
  rounded-full

  border
  border-[#E9D7BE]
  bg-white/90
  text-[#A85F08]

  shadow-[0_3px_10px_rgba(125,76,24,0.06)]

  touch-manipulation
  transition-colors
  duration-200

  hover:border-[#C9790B]
  hover:bg-[#FFF1DD]

  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#C9790B]
  focus-visible:ring-offset-2
`;

/* ==========================================================
   RESPONSIVE VISIBLE COUNT
   ========================================================== */

function getVisibleCount() {
  if (typeof window === "undefined") {
    return 1;
  }

  if (window.innerWidth >= 1280) {
    return 3;
  }

  if (window.innerWidth >= 768) {
    return 2;
  }

  return 1;
}

/* ==========================================================
   MAIN COMPONENT
   ========================================================== */

export default function Testimonials() {
  const reducedMotion =
    useReducedMotion() === true;

  /* ========================================================
     CAROUSEL STATE
     ======================================================== */

  const [pageIndex, setPageIndex] =
    useState(0);

  const [visibleCount, setVisibleCount] =
    useState(getVisibleCount);

  const [isHovered, setIsHovered] =
    useState(false);

  const [isFocused, setIsFocused] =
    useState(false);


  const [isTouching, setIsTouching] =
    useState(false);

  const [isPageVisible, setIsPageVisible] =
    useState(true);

  const [direction, setDirection] =
    useState(1);

  const touchStartRef = useRef<{
    x: number;
    y: number;
  } | null>(null);

  /* ========================================================
     FEEDBACK STATE
     ======================================================== */

  const [feedbackOpen, setFeedbackOpen] =
    useState(false);

  const [rating, setRating] =
    useState(0);

  const [hoverRating, setHoverRating] =
    useState(0);

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [feedback, setFeedback] =
    useState("");

  const [formError, setFormError] =
    useState("");

  const feedbackButtonRef =
    useRef<HTMLButtonElement>(null);

  const feedbackDialogRef =
    useRef<HTMLDialogElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  /* ========================================================
     CAROUSEL CALCULATIONS
     ======================================================== */

  const total = testimonials.length;

  const pageCount = Math.max(
    1,
    Math.ceil(total / visibleCount)
  );

  const currentPage = Math.min(
    pageIndex,
    pageCount - 1
  );

  const startIndex =
    currentPage * visibleCount;

  const visibleTestimonials =
    total === 0
      ? []
      : Array.from(
          {
            length: Math.min(
              visibleCount,
              total
            ),
          },
          (_, index) =>
            testimonials[
              (startIndex + index) % total
            ]
        );

  const canNavigate =
    pageCount > 1;

  const autoplayActive =
    canNavigate &&
    !isHovered &&
    !isFocused &&
    !isTouching &&
    !feedbackOpen &&
    !reducedMotion &&
    isPageVisible;

  /* ========================================================
     RESPONSIVE CAROUSEL
     ======================================================== */

  useEffect(() => {
    const tabletQuery =
      window.matchMedia("(min-width: 768px)");

    const desktopQuery =
      window.matchMedia("(min-width: 1280px)");

    const updateVisibleCount = () => {
      setVisibleCount(getVisibleCount());
      setPageIndex(0);
    };

    updateVisibleCount();

    tabletQuery.addEventListener(
      "change",
      updateVisibleCount
    );

    desktopQuery.addEventListener(
      "change",
      updateVisibleCount
    );

    return () => {
      tabletQuery.removeEventListener(
        "change",
        updateVisibleCount
      );

      desktopQuery.removeEventListener(
        "change",
        updateVisibleCount
      );
    };
  }, []);

  /* ========================================================
     PAUSE WHEN BROWSER TAB IS HIDDEN
     ======================================================== */

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };

    handleVisibilityChange();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  /* ========================================================
     PREVIOUS PAGE
     ======================================================== */

  const goToPrevious = useCallback(() => {
    if (pageCount <= 1) return;

    setDirection(-1);

    setPageIndex((current) => {
      return (
        (current - 1 + pageCount) %
        pageCount
      );
    });
  }, [pageCount]);

  /* ========================================================
     NEXT PAGE
     ======================================================== */

  const goToNext = useCallback(() => {
    if (pageCount <= 1) return;

    setDirection(1);

    setPageIndex((current) => {
      return (current + 1) % pageCount;
    });
  }, [pageCount]);

  /* ========================================================
     PAGINATION NAVIGATION
     ======================================================== */

  const goToPage = (nextPage: number) => {
    if (
      nextPage < 0 ||
      nextPage >= pageCount ||
      nextPage === currentPage
    ) {
      return;
    }

    setDirection(
      nextPage > currentPage ? 1 : -1
    );

    setPageIndex(nextPage);
  };

  /* ========================================================
     AUTOMATIC CAROUSEL

     Automatically advances every three seconds.
     Pauses during manual interaction, feedback,
     keyboard focus and reduced motion.
     ======================================================== */

  useEffect(() => {
    if (!autoplayActive) return;

    const interval = window.setInterval(() => {
      setDirection(1);

      setPageIndex((current) => {
        return (current + 1) % pageCount;
      });
    }, CAROUSEL_INTERVAL);

    return () => {
      window.clearInterval(interval);
    };
  }, [autoplayActive, pageCount, currentPage]);

  /* ========================================================
     MOBILE SWIPE NAVIGATION
     ======================================================== */

  const handleTouchStart = (
    event: TouchEvent<HTMLDivElement>
  ) => {
    if (
      !canNavigate ||
      event.touches.length !== 1
    ) {
      touchStartRef.current = null;
      setIsTouching(false);
      return;
    }

    const touch = event.touches[0];

    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
    };

    setIsTouching(true);
  };

  const handleTouchEnd = (
    event: TouchEvent<HTMLDivElement>
  ) => {
    const start = touchStartRef.current;

    touchStartRef.current = null;
    setIsTouching(false);

    if (
      !start ||
      !event.changedTouches.length
    ) {
      return;
    }

    const touch = event.changedTouches[0];

    const deltaX =
      touch.clientX - start.x;

    const deltaY =
      touch.clientY - start.y;

    /* Ignore normal vertical page scrolling */

    if (
      Math.abs(deltaX) < SWIPE_THRESHOLD ||
      Math.abs(deltaX) <= Math.abs(deltaY)
    ) {
      return;
    }

    if (deltaX < 0) {
      goToNext();
    } else {
      goToPrevious();
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
    setIsTouching(false);
  };

  /* ========================================================
     FEEDBACK POPUP CONTROLS
     ======================================================== */

  const openFeedback = () => {
    setFormError("");
    setHoverRating(0);
    setFeedbackOpen(true);
  };

  const closeFeedback = useCallback(() => {
    setFeedbackOpen(false);
    setHoverRating(0);
    setFormError("");
  }, []);

  /* ========================================================
     ACCESSIBLE FEEDBACK DIALOG

     Native dialog provides modal focus management.
     Body scrolling is locked while it is open.
     ======================================================== */

  useEffect(() => {
    if (!feedbackOpen) return;

    const dialog =
      feedbackDialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    const trigger =
      feedbackButtonRef.current;

    document.body.style.overflow = "hidden";

    if (!dialog.open) {
      dialog.showModal();
    }

    const frame =
      window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus({
          preventScroll: true,
        });
      });

    return () => {
      window.cancelAnimationFrame(frame);

      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;

      trigger?.focus({
        preventScroll: true,
      });
    };
  }, [feedbackOpen]);

  /* ========================================================
     FEEDBACK FORM VALIDATION
     ======================================================== */

  const handleSubmitFeedback = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");

    if (rating === 0) {
      setFormError(
        "Please select your star rating."
      );
      return;
    }

    if (name.trim().length < 2) {
      setFormError(
        "Please enter your full name."
      );
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setFormError(
        "Please enter a valid email address."
      );
      return;
    }

    if (feedback.trim().length < 10) {
      setFormError(
        "Please enter at least 10 characters in your feedback."
      );
      return;
    }

    /*
      BACKEND INTEGRATION

      Connect the feedback submission API here.

      Do not display a successful submission
      until the backend confirms that the
      feedback has been saved.
    */

    setFormError(
      "Feedback submission is not available yet. Please try again once the service is connected."
    );
  };

  /* ========================================================
     MAIN SECTION
     ======================================================== */

  return (
    <>
      <motion.section
        aria-labelledby="testimonials-title"
        initial={
          reducedMotion
            ? false
            : {
                opacity: 0,
                y: 18,
              }
        }
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{
          once: true,
          amount: 0.08,
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.55,
        }}
        className="
          relative
          isolate
          w-full
          min-w-0
          overflow-hidden

          bg-[#FFFAF2]
          py-10
          text-[#171717]

          sm:py-12
          lg:py-14
        "
      >
        {/* ================================================
            FESTIVE CULTURAL BACKGROUND
            ================================================ */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            -z-10
            overflow-hidden
          "
        >
          <img
            src={TESTIMONIALS_BACKGROUND}
            alt=""
            loading="lazy"
            decoding="async"
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
              object-center
            "
          />

          {/* Improve mobile content readability */}

          <div
            className="
              absolute
              inset-0
              bg-[#FFFAF2]/60

              md:bg-[#FFFAF2]/30
              lg:bg-[#FFFAF2]/20
            "
          />
        </div>

        {/* ================================================
            MAIN CONTENT

            Mobile:
            Heading, carousel, controls, feedback.

            Desktop:
            Heading and feedback button in one row.
            ================================================ */}

        <div
          className="
            relative
            z-10
            mx-auto
            grid
            w-full
            min-w-0
            max-w-[1600px]
            grid-cols-1
            gap-y-5
            px-4

            sm:px-8

            md:grid-cols-[minmax(0,1fr)_auto]
            md:items-center
            md:gap-x-4
            md:gap-y-7

            lg:px-[6.5%]
          "
        >
          {/* ==============================================
              SECTION HEADING
              ============================================== */}

          <div
            className="
              order-1
              min-w-0

              md:col-start-1
              md:row-start-1
            "
          >
            <h2
              id="testimonials-title"
              className="
                text-[28px]
                font-extrabold
                leading-tight
                tracking-tight
                text-[#171717]

                sm:text-3xl
                lg:text-[38px]
              "
            >
              What Our Users Say
            </h2>
          </div>

          {/* ==============================================
              SHARE YOUR FEEDBACK BUTTON
              ============================================== */}

          <motion.button
            ref={feedbackButtonRef}
            type="button"
            onClick={openFeedback}
            aria-haspopup="dialog"
            aria-expanded={feedbackOpen}
            whileTap={
              reducedMotion
                ? undefined
                : { scale: 0.98 }
            }
            className="
              group
              order-3
              inline-flex
              min-h-12.5
              w-full
              min-w-0
              items-center
              justify-center
              gap-2.5

              rounded-full
              border
              border-[#B76A08]
              bg-[#B76A08]

              px-5
              py-3

              text-[15px]
              font-semibold
              text-white

              shadow-[0_5px_18px_rgba(217,133,37,0.20)]

              touch-manipulation
              transition-all
              duration-300

              hover:border-[#A85F08]
              hover:bg-[#A85F08]

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#C9790B]
              focus-visible:ring-offset-4

              md:order-2
              md:col-start-2
              md:row-start-1
              md:w-auto
              md:shrink-0

              sm:px-6
              sm:py-3.5

              lg:border-[#D98525]
              lg:bg-[#D98525]
              lg:text-sm

              lg:hover:border-[#BC6D13]
              lg:hover:bg-[#BC6D13]
              lg:hover:shadow-[0_8px_24px_rgba(217,133,37,0.28)]

              motion-reduce:transition-none
            "
          >
            <MessageSquarePlus
              size={19}
              strokeWidth={1.9}
              aria-hidden="true"
              className="shrink-0"
            />

            Share Your Feedback
          </motion.button>

          {/* ==============================================
              TESTIMONIAL CAROUSEL
              ============================================== */}

          {total > 0 && (
            <div
              role="region"
              aria-label="Customer testimonials"
              aria-roledescription="carousel"
              onMouseEnter={() =>
                setIsHovered(true)
              }
              onMouseLeave={() =>
                setIsHovered(false)
              }
              onFocusCapture={() =>
                setIsFocused(true)
              }
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setIsFocused(false);
                }
              }}
              className="
                relative
                order-2
                w-full
                min-w-0

                md:order-3
                md:col-span-2
                md:row-start-2
              "
            >
              {/* ========================================
                  SWIPEABLE TESTIMONIAL AREA
                  ======================================== */}

              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={handleTouchCancel}
                aria-live={
                  autoplayActive
                    ? "off"
                    : "polite"
                }
                className="
                  relative
                  w-full
                  min-w-0
                  overflow-hidden
                  py-1
                "
                style={{
                  touchAction: "pan-y pinch-zoom",
                }}
              >
                <AnimatePresence
                  mode="wait"
                  initial={false}
                  custom={direction}
                >
                  <motion.div
                    key={`${currentPage}-${visibleCount}`}
                    custom={direction}
                    variants={{
                      enter: (dir: number) => ({
                        opacity: reducedMotion
                          ? 1
                          : 0,
                        x: reducedMotion
                          ? 0
                          : dir * 35,
                      }),

                      center: {
                        opacity: 1,
                        x: 0,
                      },

                      exit: (dir: number) => ({
                        opacity: reducedMotion
                          ? 1
                          : 0,
                        x: reducedMotion
                          ? 0
                          : dir * -35,
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: reducedMotion
                        ? 0
                        : 0.3,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="
                      grid
                      w-full
                      min-w-0
                      grid-cols-1
                      items-stretch
                      gap-4

                      md:grid-cols-2
                      xl:grid-cols-3
                      xl:gap-5
                    "
                  >
                    {visibleTestimonials.map(
                      (testimonial) => (
                        <div
                          key={testimonial.id}
                          className="h-full min-w-0"
                        >
                          <TestimonialCard
                            testimonial={testimonial}
                          />
                        </div>
                      )
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* ========================================
                  CAROUSEL NAVIGATION
                  ======================================== */}

              {canNavigate && (
                <div className="mt-4 min-w-0">
                  <div
                    className="
                      flex
                      min-w-0
                      flex-wrap
                      items-center
                      justify-center
                      gap-2

                      sm:gap-3
                    "
                  >
                    {/* PREVIOUS BUTTON */}

                    <button
                      type="button"
                      onClick={goToPrevious}
                      aria-label="Previous testimonials"
                      className={
                        NAVIGATION_BUTTON_CLASS
                      }
                    >
                      <ChevronLeft
                        size={21}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </button>

                    {/* PAGINATION DOTS */}

                    {pageCount <= 7 ? (
                      <div
                        role="group"
                        aria-label="Testimonial pages"
                        className="
                          flex
                          min-w-0
                          flex-wrap
                          items-center
                          justify-center
                        "
                      >
                        {Array.from({
                          length: pageCount,
                        }).map((_, index) => {
                          const active =
                            currentPage === index;

                          return (
                            <button
                              key={index}
                              type="button"
                              onClick={() =>
                                goToPage(index)
                              }
                              aria-label={`Go to testimonial page ${index + 1}`}
                              aria-current={
                                active
                                  ? "true"
                                  : undefined
                              }
                              className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-full

                                touch-manipulation

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#C9790B]
                              "
                            >
                              <span
                                aria-hidden="true"
                                className={`
                                  h-2
                                  rounded-full

                                  transition-all
                                  duration-300

                                  motion-reduce:transition-none

                                  ${
                                    active
                                      ? "w-6 bg-[#C9790B]"
                                      : "w-2 bg-[#D8C5AD]"
                                  }
                                `}
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span
                        className="
                          min-w-12
                          text-center
                          text-[14px]
                          font-semibold
                          tabular-nums
                          text-[#A85F08]
                        "
                      >
                        {currentPage + 1} / {pageCount}
                      </span>
                    )}

                    {/* NEXT BUTTON */}

                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Next testimonials"
                      className={
                        NAVIGATION_BUTTON_CLASS
                      }
                    >
                      <ChevronRight
                        size={21}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </button>

                    
                  </div>

                  {/* MOBILE SWIPE INSTRUCTION */}

                  <p
                    className="
                      mt-1
                      text-center
                      text-[13px]
                      leading-relaxed
                      text-[#77706A]

                      md:hidden
                    "
                  >
                    Swipe to explore more reviews
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ==============================================
              EMPTY REVIEWS STATE
              ============================================== */}

          {total === 0 && (
            <div
              className="
                order-2
                rounded-2xl
                border
                border-[#EADCC8]
                bg-white/90
                px-5
                py-8
                text-center

                md:order-3
                md:col-span-2
                md:row-start-2
              "
            >
              <MessageSquareHeart
                size={32}
                strokeWidth={1.6}
                aria-hidden="true"
                className="mx-auto mb-3 text-[#C9790B]"
              />

              <p
                className="
                  text-[16px]
                  leading-relaxed
                  text-[#666666]

                  sm:text-sm
                "
              >
                Be the first to share your
                experience with VizhaTickets.
              </p>
            </div>
          )}
        </div>
      </motion.section>

      {/* ==================================================
          FEEDBACK POPUP

          Rendered through a portal so it is not
          affected by parent stacking or overflow.
          ================================================== */}

      {feedbackOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <dialog
            ref={feedbackDialogRef}
            aria-labelledby="feedback-title"
            aria-describedby="feedback-description"
            onCancel={(event) => {
              event.preventDefault();
              closeFeedback();
            }}
            onClick={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closeFeedback();
              }
            }}
            className="
              fixed
              inset-0
              m-0
              h-dvh
              max-h-none
              w-full
              max-w-none
              overflow-y-auto
              overscroll-contain

              border-0
              bg-transparent
              p-0

              backdrop:bg-black/55
              backdrop:backdrop-blur-[5px]
            "
          >
            {/* DIALOG POSITIONING */}

            <div
              onClick={(event) => {
                if (
                  event.target ===
                  event.currentTarget
                ) {
                  closeFeedback();
                }
              }}
              className="
                flex
                min-h-full
                w-full
                items-center
                justify-center

                px-3
                py-4

                sm:p-6
              "
            >
              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        scale: 0.96,
                        y: 15,
                      }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                transition={{
                  duration: reducedMotion
                    ? 0
                    : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="
                  relative
                  w-full
                  min-w-0
                  max-w-125
                  rounded-[22px]

                  border
                  border-[#F0DFCA]
                  bg-white

                  px-4
                  py-5

                  shadow-[0_25px_90px_rgba(0,0,0,0.22)]

                  sm:rounded-3xl
                  sm:p-8
                "
              >
                {/* ========================================
                    CLOSE BUTTON
                    ======================================== */}

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeFeedback}
                  aria-label="Close feedback popup"
                  className="
                    absolute
                    right-3
                    top-3
                    z-10
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-full

                    bg-[#F8F4EE]
                    text-[#666666]

                    touch-manipulation
                    transition-colors
                    duration-200

                    hover:bg-[#F3E2CB]
                    hover:text-[#BC6D13]

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#C9790B]

                    sm:right-4
                    sm:top-4
                  "
                >
                  <X
                    size={21}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>

                {/* ========================================
                    POPUP HEADING
                    ======================================== */}

                <div className="mb-5 text-center sm:mb-6">
                  <div
                    className="
                      mx-auto
                      mb-3
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-[18px]

                      bg-[#FFF0DB]
                      text-[#D98525]

                      sm:mb-4
                      sm:h-16
                      sm:w-16
                      sm:rounded-[20px]
                    "
                  >
                    <MessageSquareHeart
                      size={28}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    id="feedback-title"
                    className="
                      text-[24px]
                      font-extrabold
                      leading-tight
                      tracking-tight
                      text-[#171717]

                      sm:text-[28px]
                    "
                  >
                    Share Your Experience
                  </h3>

                  <p
                    id="feedback-description"
                    className="
                      mx-auto
                      mt-2
                      max-w-85
                      text-[15px]
                      leading-relaxed
                      text-[#666666]

                      sm:text-sm
                    "
                  >
                    Your feedback helps us create
                    a better experience for everyone.
                  </p>
                </div>

                {/* ========================================
                    FEEDBACK FORM
                    ======================================== */}

                <form
                  onSubmit={handleSubmitFeedback}
                  className="space-y-4 sm:space-y-5"
                >
                  {/* ======================================
                      STAR RATING
                      ====================================== */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[#F0E2CF]
                      bg-[#FFFAF3]
                      px-2
                      py-4
                      text-center

                      sm:p-4
                    "
                  >
                    <p
                      id="rating-label"
                      className="
                        mb-2
                        text-[15px]
                        font-semibold
                        text-[#333333]

                        sm:text-sm
                      "
                    >
                      How was your experience?
                    </p>

                    <div
                      role="group"
                      aria-labelledby="rating-label"
                      onMouseLeave={() =>
                        setHoverRating(0)
                      }
                      className="
                        flex
                        flex-wrap
                        items-center
                        justify-center
                        gap-0

                        min-[375px]:gap-1
                        sm:gap-2
                      "
                    >
                      {[1, 2, 3, 4, 5].map(
                        (star) => {
                          const active =
                            star <=
                            (hoverRating || rating);

                          return (
                            <motion.button
                              key={star}
                              type="button"
                              aria-label={`${star} star rating`}
                              aria-pressed={
                                rating === star
                              }
                              onMouseEnter={() =>
                                setHoverRating(star)
                              }
                              onClick={() => {
                                setRating(star);
                                setHoverRating(0);
                                setFormError("");
                              }}
                              whileTap={
                                reducedMotion
                                  ? undefined
                                  : { scale: 0.9 }
                              }
                              className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-lg

                                touch-manipulation

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#C9790B]
                              "
                            >
                              <Star
                                size={30}
                                strokeWidth={1.6}
                                aria-hidden="true"
                                fill={
                                  active
                                    ? "#E99A16"
                                    : "transparent"
                                }
                                color={
                                  active
                                    ? "#E99A16"
                                    : "#D9C9B4"
                                }
                                className="sm:h-8 sm:w-8"
                              />
                            </motion.button>
                          );
                        }
                      )}
                    </div>

                    <p
                      aria-live="polite"
                      className="
                        mt-2
                        min-h-5
                        text-[14px]
                        font-semibold
                        text-[#A85F08]

                        sm:text-[13px]
                      "
                    >
                      {RATING_LABELS[
                        hoverRating || rating
                      ] || "Select your rating"}
                    </p>
                  </div>

                  {/* ======================================
                      FULL NAME
                      ====================================== */}

                  <div>
                    <label
                      htmlFor="feedback-name"
                      className="
                        mb-2
                        block
                        text-[14px]
                        font-semibold
                        text-[#333333]
                      "
                    >
                      Full Name

                      <span
                        aria-hidden="true"
                        className="ml-1 text-[#D98525]"
                      >
                        *
                      </span>
                    </label>

                    <input
                      id="feedback-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                      placeholder="Enter your full name"
                      autoComplete="name"
                      maxLength={100}
                      required
                      className={`
                        ${FORM_CONTROL_CLASS}
                        min-h-12
                        py-3
                      `}
                    />
                  </div>

                  {/* ======================================
                      EMAIL ADDRESS
                      ====================================== */}

                  <div>
                    <label
                      htmlFor="feedback-email"
                      className="
                        mb-2
                        block
                        text-[14px]
                        font-semibold
                        text-[#333333]
                      "
                    >
                      Email Address

                      <span
                        aria-hidden="true"
                        className="ml-1 text-[#D98525]"
                      >
                        *
                      </span>
                    </label>

                    <input
                      id="feedback-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="Enter your email address"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={254}
                      required
                      className={`
                        ${FORM_CONTROL_CLASS}
                        min-h-12
                        py-3
                      `}
                    />
                  </div>

                  {/* ======================================
                      FEEDBACK MESSAGE
                      ====================================== */}

                  <div>
                    <label
                      htmlFor="feedback-message"
                      className="
                        mb-2
                        block
                        text-[14px]
                        font-semibold
                        text-[#333333]
                      "
                    >
                      Your Feedback

                      <span
                        aria-hidden="true"
                        className="ml-1 text-[#D98525]"
                      >
                        *
                      </span>
                    </label>

                    <textarea
                      id="feedback-message"
                      name="feedback"
                      value={feedback}
                      onChange={(event) =>
                        setFeedback(event.target.value)
                      }
                      placeholder="Tell us about your experience with VizhaTickets..."
                      rows={4}
                      maxLength={500}
                      required
                      aria-describedby="feedback-character-count"
                      className={`
                        ${FORM_CONTROL_CLASS}
                        min-h-27.5
                        resize-y
                        py-3
                        leading-relaxed
                      `}
                    />

                    <div
                      id="feedback-character-count"
                      className="
                        mt-1
                        text-right
                        text-[12px]
                        tabular-nums
                        text-[#777777]
                      "
                    >
                      {feedback.length}/500
                    </div>
                  </div>

                  {/* ======================================
                      VALIDATION ERROR
                      ====================================== */}

                  <AnimatePresence initial={false}>
                    {formError && (
                      <motion.div
                        role="alert"
                        initial={
                          reducedMotion
                            ? false
                            : {
                                opacity: 0,
                                y: -5,
                              }
                        }
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        exit={{
                          opacity: 0,
                        }}
                        transition={{
                          duration: reducedMotion
                            ? 0
                            : 0.2,
                        }}
                        className="
                          rounded-xl
                          border
                          border-red-200
                          bg-red-50
                          px-4
                          py-3

                          text-[14px]
                          leading-relaxed
                          text-red-700
                        "
                      >
                        {formError}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* ======================================
                      SUBMIT BUTTON
                      ====================================== */}

                  <motion.button
                    type="submit"
                    whileTap={
                      reducedMotion
                        ? undefined
                        : { scale: 0.98 }
                    }
                    className="
                      flex
                      min-h-12.5
                      w-full
                      items-center
                      justify-center
                      gap-2.5
                      rounded-xl

                      bg-[#B76A08]
                      px-4
                      py-3

                      text-[15px]
                      font-semibold
                      text-white

                      shadow-[0_5px_18px_rgba(217,133,37,0.22)]

                      touch-manipulation
                      transition-all
                      duration-300

                      hover:bg-[#A85F08]

                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#C9790B]
                      focus-visible:ring-offset-2

                      sm:text-sm

                      lg:bg-[#D98525]
                      lg:hover:bg-[#BC6D13]
                      lg:hover:shadow-[0_8px_22px_rgba(217,133,37,0.30)]

                      motion-reduce:transition-none
                    "
                  >
                    <Send
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                    />

                    Submit Feedback
                  </motion.button>

                  {/* ======================================
                      PRIVACY NOTE
                      ====================================== */}

                  <p
                    className="
                      text-center
                      text-[13px]
                      leading-relaxed
                      text-[#777777]

                      sm:text-[12px]
                    "
                  >
                    Your email address will not be
                    displayed in public reviews.
                  </p>
                </form>
              </motion.div>
            </div>
          </dialog>,
          document.body
        )}
    </>
  );
}
