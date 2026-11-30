"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";

import {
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

/* ==========================================
   TESTIMONIALS CONFIGURATION
========================================== */

const TESTIMONIALS_BACKGROUND =
  "/images/testimonials/testimonials-newsletter-bg.png";

const CAROUSEL_INTERVAL = 3000;

const RATING_LABELS = [
  "",
  "Poor",
  "Fair",
  "Good",
  "Very Good",
  "Excellent",
];

/* ==========================================
   TESTIMONIALS SECTION
========================================== */

export default function Testimonials() {
  const reducedMotion = useReducedMotion();

  /* ==========================================
     CAROUSEL STATE
  ========================================== */

  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  /* ==========================================
     FEEDBACK STATE
  ========================================== */

  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");

  const [formError, setFormError] = useState("");

  const total = testimonials.length;

  /* ==========================================
     RESPONSIVE CAROUSEL
  ========================================== */

  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;

      if (width >= 1280) {
        setVisibleCount(3);
      } else if (width >= 768) {
        setVisibleCount(2);
      } else {
        setVisibleCount(1);
      }

      setStartIndex(0);
    };

    updateVisibleCount();

    window.addEventListener(
      "resize",
      updateVisibleCount
    );

    return () => {
      window.removeEventListener(
        "resize",
        updateVisibleCount
      );
    };
  }, []);

  /* ==========================================
     AUTOMATIC CAROUSEL — EVERY 3 SECONDS
  ========================================== */

  useEffect(() => {
    if (
      total <= visibleCount ||
      isHovered ||
      isFocused ||
      feedbackOpen ||
      reducedMotion
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setStartIndex((current) => {
        const nextIndex = current + visibleCount;

        return nextIndex >= total ? 0 : nextIndex;
      });
    }, CAROUSEL_INTERVAL);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    total,
    visibleCount,
    isHovered,
    isFocused,
    feedbackOpen,
    reducedMotion,
  ]);

  /* ==========================================
     VISIBLE TESTIMONIALS
  ========================================== */

  const visibleTestimonials = Array.from(
    {
      length: Math.min(visibleCount, total),
    },
    (_, index) =>
      testimonials[(startIndex + index) % total]
  );

  /* ==========================================
     FEEDBACK POPUP CONTROLS
  ========================================== */

  const openFeedback = () => {
    setFormError("");
    setFeedbackOpen(true);
  };

  const closeFeedback = () => {
    setFeedbackOpen(false);
    setHoverRating(0);
    setFormError("");
  };

  /* ==========================================
     LOCK BODY SCROLL AND ESCAPE KEY
  ========================================== */

  useEffect(() => {
    if (!feedbackOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFeedbackOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [feedbackOpen]);

  /* ==========================================
     FEEDBACK FORM VALIDATION
  ========================================== */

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

  /* ==========================================
     SECTION RENDER
  ========================================== */

  return (
    <>
      <motion.section
        initial={
          reducedMotion
            ? false
            : { opacity: 0, y: 18 }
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
          relative isolate w-full overflow-hidden
          bg-[#fffaf2] py-10 text-[#171717]
          sm:py-12 lg:py-14
        "
      >
        {/* FESTIVE CULTURAL BACKGROUND */}

        <div className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={TESTIMONIALS_BACKGROUND}
            alt=""
            fill
            priority={false}
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* SOFT BACKGROUND OVERLAY */}

          <div className="absolute inset-0 bg-[#fffaf2]/20" />
        </div>

        {/* MAIN CONTENT */}

        <div
          className="
            relative z-10 mx-auto w-full
            max-w-[1600px] px-5
            sm:px-8 lg:px-[6.5%]
          "
        >
          {/* SECTION HEADING AND FEEDBACK BUTTON */}

          <div
            className="
              mb-6 flex flex-wrap items-center
              justify-between gap-4 sm:mb-7
            "
          >
            <h2
              className="
                text-2xl font-extrabold
                tracking-tight
                sm:text-3xl lg:text-[38px]
              "
            >
              What Our Users Say
            </h2>

            {/* SHARE YOUR FEEDBACK BUTTON */}

            <motion.button
              type="button"
              onClick={openFeedback}
              whileHover={
                reducedMotion
                  ? undefined
                  : { y: -2 }
              }
              whileTap={
                reducedMotion
                  ? undefined
                  : { scale: 0.97 }
              }
              className="
                group inline-flex shrink-0
                items-center justify-center gap-2.5
                rounded-full border border-[#d98525]
                bg-[#d98525] px-5 py-3
                text-[13px] font-semibold text-white
                shadow-[0_5px_18px_rgba(217,133,37,0.20)]
                transition-all duration-300
                hover:border-[#bc6d13]
                hover:bg-[#bc6d13]
                hover:shadow-[0_8px_24px_rgba(217,133,37,0.28)]
                sm:px-6 sm:py-3.5 sm:text-sm
              "
            >
              <MessageSquarePlus
                size={19}
                strokeWidth={1.9}
              />

              Share Your Feedback
            </motion.button>
          </div>

          {/* AUTOMATIC TESTIMONIAL CAROUSEL */}

          {total > 0 && (
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocusCapture={() => setIsFocused(true)}
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setIsFocused(false);
                }
              }}
              className="relative overflow-hidden"
              aria-label="Customer testimonials"
              aria-roledescription="carousel"
            >
              <AnimatePresence
                mode="wait"
                initial={false}
              >
                <motion.div
                  key={`${startIndex}-${visibleCount}`}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: 45 }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={
                    reducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, x: -45 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="
                    grid grid-cols-1 items-stretch
                    gap-4 md:grid-cols-2
                    xl:grid-cols-3 xl:gap-5
                  "
                >
                  {visibleTestimonials.map(
                    (testimonial) => (
                      <div
                        key={testimonial.id}
                        className="min-w-0"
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
          )}

          {/* EMPTY REVIEWS STATE */}

          {total === 0 && (
            <div className="rounded-2xl border border-[#eadcc8] bg-white/80 p-8 text-center">
              <p className="text-sm text-[#777777]">
                Be the first to share your experience
                with VizhaTickets.
              </p>
            </div>
          )}
        </div>
      </motion.section>

      {/* ==========================================
          FEEDBACK POPUP
      ========================================== */}

      <AnimatePresence>
        {feedbackOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeFeedback}
            className="
              fixed inset-0 z-9999
              flex items-center justify-center
              overflow-y-auto bg-black/50
              p-4 backdrop-blur-[5px]
              sm:p-6
            "
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-title"
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.94,
                      y: 20,
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 10,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              className="
                relative w-full max-w-125
                max-h-[90dvh] overflow-y-auto
                rounded-3xl
                border border-[#f0dfca]
                bg-white p-6
                shadow-[0_25px_90px_rgba(0,0,0,0.22)]
                sm:p-8
              "
            >
              {/* CLOSE BUTTON */}

              <button
                type="button"
                onClick={closeFeedback}
                aria-label="Close feedback popup"
                autoFocus
                className="
                  absolute right-4 top-4
                  flex h-9 w-9 items-center
                  justify-center rounded-full
                  bg-[#f8f4ee] text-[#666666]
                  transition-colors duration-200
                  hover:bg-[#f3e2cb]
                  hover:text-[#bc6d13]
                "
              >
                <X size={19} strokeWidth={2} />
              </button>

              {/* POPUP HEADING */}

              <div className="mb-6 text-center">
                <div
                  className="
                    mx-auto mb-4 flex h-16
                    w-16 items-center
                    justify-center rounded-[20px]
                    bg-[#fff0db] text-[#d98525]
                  "
                >
                  <MessageSquareHeart
                    size={30}
                    strokeWidth={1.7}
                  />
                </div>

                <h3
                  id="feedback-title"
                  className="
                    text-[25px] font-extrabold
                    tracking-tight text-[#171717]
                    sm:text-[28px]
                  "
                >
                  Share Your Experience
                </h3>

                <p
                  className="
                    mx-auto mt-2 max-w-85
                    text-sm leading-relaxed
                    text-[#777777]
                  "
                >
                  Your feedback helps us create a
                  better experience for everyone.
                </p>
              </div>

              {/* FEEDBACK FORM */}

              <form
                onSubmit={handleSubmitFeedback}
                className="space-y-5"
              >
                {/* STAR RATING */}

                <div
                  className="
                    rounded-2xl border
                    border-[#f0e2cf]
                    bg-[#fffaf3] p-4 text-center
                  "
                >
                  <p
                    id="rating-label"
                    className="
                      mb-3 text-sm font-semibold
                      text-[#333333]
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
                      flex items-center
                      justify-center gap-2 sm:gap-3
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
                              setFormError("");
                            }}
                            whileHover={
                              reducedMotion
                                ? undefined
                                : { scale: 1.15 }
                            }
                            whileTap={
                              reducedMotion
                                ? undefined
                                : { scale: 0.9 }
                            }
                            className="
                              rounded-md p-0.5
                              transition-colors
                              duration-200
                            "
                          >
                            <Star
                              size={32}
                              strokeWidth={1.6}
                              fill={
                                active
                                  ? "#e99a16"
                                  : "transparent"
                              }
                              color={
                                active
                                  ? "#e99a16"
                                  : "#d9c9b4"
                              }
                            />
                          </motion.button>
                        );
                      }
                    )}
                  </div>

                  <p
                    className="
                      mt-2 min-h-5
                      text-[13px] font-semibold
                      text-[#b97013]
                    "
                  >
                    {RATING_LABELS[
                      hoverRating || rating
                    ] || "Select your rating"}
                  </p>
                </div>

                {/* FULL NAME */}

                <div>
                  <label
                    htmlFor="feedback-name"
                    className="
                      mb-2 block text-sm
                      font-semibold text-[#333333]
                    "
                  >
                    Full Name
                    <span className="ml-1 text-[#d98525]">
                      *
                    </span>
                  </label>

                  <input
                    id="feedback-name"
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    className="
                      h-12 w-full rounded-xl
                      border border-[#e9dfd2]
                      bg-[#fcfaf7] px-4
                      text-sm text-[#171717]
                      outline-none
                      transition-all duration-200
                      placeholder:text-[#999999]
                      focus:border-[#d98525]
                      focus:bg-white
                      focus:ring-2
                      focus:ring-[#d98525]/10
                    "
                  />
                </div>

                {/* EMAIL ADDRESS */}

                <div>
                  <label
                    htmlFor="feedback-email"
                    className="
                      mb-2 block text-sm
                      font-semibold text-[#333333]
                    "
                  >
                    Email Address
                    <span className="ml-1 text-[#d98525]">
                      *
                    </span>
                  </label>

                  <input
                    id="feedback-email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="Enter your email address"
                    autoComplete="email"
                    maxLength={254}
                    required
                    className="
                      h-12 w-full rounded-xl
                      border border-[#e9dfd2]
                      bg-[#fcfaf7] px-4
                      text-sm text-[#171717]
                      outline-none
                      transition-all duration-200
                      placeholder:text-[#999999]
                      focus:border-[#d98525]
                      focus:bg-white
                      focus:ring-2
                      focus:ring-[#d98525]/10
                    "
                  />
                </div>

                {/* FEEDBACK MESSAGE */}

                <div>
                  <label
                    htmlFor="feedback-message"
                    className="
                      mb-2 block text-sm
                      font-semibold text-[#333333]
                    "
                  >
                    Your Feedback
                    <span className="ml-1 text-[#d98525]">
                      *
                    </span>
                  </label>

                  <textarea
                    id="feedback-message"
                    value={feedback}
                    onChange={(event) =>
                      setFeedback(event.target.value)
                    }
                    placeholder="Tell us about your experience with VizhaTickets..."
                    rows={4}
                    maxLength={500}
                    required
                    className="
                      min-h-27.5 w-full
                      resize-none rounded-xl
                      border border-[#e9dfd2]
                      bg-[#fcfaf7] px-4 py-3
                      text-sm leading-relaxed
                      text-[#171717] outline-none
                      transition-all duration-200
                      placeholder:text-[#999999]
                      focus:border-[#d98525]
                      focus:bg-white
                      focus:ring-2
                      focus:ring-[#d98525]/10
                    "
                  />

                  <div className="mt-1 text-right text-xs text-[#999999]">
                    {feedback.length}/500
                  </div>
                </div>

                {/* VALIDATION ERROR */}

                <AnimatePresence>
                  {formError && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="
                        rounded-xl border
                        border-red-200 bg-red-50
                        px-4 py-3 text-[13px]
                        leading-relaxed text-red-600
                      "
                    >
                      {formError}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* SUBMIT BUTTON */}

                <motion.button
                  type="submit"
                  whileHover={
                    reducedMotion
                      ? undefined
                      : { y: -1 }
                  }
                  whileTap={
                    reducedMotion
                      ? undefined
                      : { scale: 0.98 }
                  }
                  className="
                    flex h-12.5 w-full
                    items-center justify-center
                    gap-2.5 rounded-xl
                    bg-[#d98525]
                    text-sm font-semibold text-white
                    shadow-[0_5px_18px_rgba(217,133,37,0.22)]
                    transition-all duration-300
                    hover:bg-[#bc6d13]
                    hover:shadow-[0_8px_22px_rgba(217,133,37,0.30)]
                  "
                >
                  <Send size={17} strokeWidth={2} />

                  Submit Feedback
                </motion.button>

                {/* PRIVACY NOTE */}

                <p
                  className="
                    text-center text-[11px]
                    leading-relaxed text-[#999999]
                  "
                >
                  Your email address will not be
                  displayed in public reviews.
                </p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}