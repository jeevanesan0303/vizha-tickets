
"use client";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowRight,
  QrCode,
  Search,
  Ticket,
  UsersRound,
} from "lucide-react";

/* ==========================================================
   VIZHATICKETS — HOW IT WORKS

   RESPONSIVE IMPROVEMENTS
   ----------------------------------------------------------
   - Improved mobile typography
   - Readable step descriptions
   - Compact mobile icon containers
   - Consistent timeline alignment
   - Adaptive vertical connectors
   - Improved section spacing
   - Preserved tablet two-column layout
   - Preserved desktop four-column layout
   - Preserved entrance animations
   - Reduced motion accessibility
   ========================================================== */

/* ==========================================================
   STEP CONFIGURATION
   ========================================================== */

const steps = [
  {
    number: "01",
    title: "Find Events",
    description:
      "Search and explore events happening near you.",
    icon: Search,
  },
  {
    number: "02",
    title: "Book Tickets",
    description:
      "Choose your tickets and secure your spot in just a few clicks.",
    icon: Ticket,
  },
  {
    number: "03",
    title: "Get Your Ticket",
    description:
      "Receive e-tickets instantly via email or our app.",
    icon: QrCode,
  },
  {
    number: "04",
    title: "Enjoy the Event",
    description:
      "Be there and create amazing memories!",
    icon: UsersRound,
  },
] as const;

/* ==========================================================
   MAIN COMPONENT
   ========================================================== */

export default function HowItWorks() {
  const reducedMotion =
    useReducedMotion() === true;

  return (
    <section
      aria-labelledby="how-it-works-title"
      className="
        relative
        isolate
        w-full
        min-w-0
        overflow-hidden
        bg-white

        py-10

        sm:py-14
        lg:py-17.5
      "
    >
      {/* ================================================
          BACKGROUND DECORATION
          ================================================ */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-30
          -top-30
          h-90
          w-90
          rounded-full
          bg-[#F7E5C9]/20
          blur-[90px]
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-40
          -left-32.5
          h-80
          w-80
          rounded-full
          bg-[#FFF1DF]/20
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
            SECTION HEADING
            ============================================== */}

        <motion.div
          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0,
                  y: 16,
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
            duration: reducedMotion ? 0 : 0.5,
            ease: "easeOut",
          }}
          className="
            mb-8
            min-w-0

            sm:mb-10
            lg:mb-13
          "
        >
          {/* GOLD ACCENT */}

          <div
            aria-hidden="true"
            className="
              mb-3
              h-1
              w-8
              rounded-full
              bg-linear-to-r
              from-[#E99A18]
              to-[#BD6E05]
            "
          />

          {/* SECTION TITLE */}

          <h2
            id="how-it-works-title"
            className="
              vizha-heading
              text-[28px]
              font-bold
              leading-tight
              tracking-tight
              text-[#171717]

              sm:text-[32px]
              lg:text-[35px]
            "
          >
            How It Works
          </h2>

          {/* SECTION DESCRIPTION */}

          <p
            className="
              mt-3
              max-w-130
              text-[16px]
              leading-[1.7]
              text-[#666666]

              lg:text-[14px]
              lg:text-[#777777]
            "
          >
            From discovering your favourite events to
            enjoying every moment — booking with Vizha
            Tickets is simple and seamless.
          </p>
        </motion.div>

        {/* ==============================================
            RESPONSIVE STEP GRID

            Mobile:
            Single-column vertical timeline.

            Tablet:
            Two-column grid.

            Desktop:
            Original four-column grid.
            ============================================== */}

        <ol
          className="
            relative
            m-0
            grid
            w-full
            min-w-0
            list-none
            grid-cols-1
            gap-7
            p-0

            sm:grid-cols-2
            sm:gap-x-8
            sm:gap-y-10

            lg:grid-cols-4
            lg:gap-5

            xl:gap-7
          "
        >
          {steps.map((step, index) => {
            const Icon = step.icon;

            const isLast =
              index === steps.length - 1;

            return (
              <motion.li
                key={step.number}
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 20,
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
                  duration: reducedMotion ? 0 : 0.5,

                  delay: reducedMotion
                    ? 0
                    : index * 0.08,

                  ease: "easeOut",
                }}
                className="
                  group
                  relative
                  min-w-0
                "
              >
                {/* ======================================
                    MOBILE VERTICAL TIMELINE CONNECTOR

                    Automatically follows the height
                    of the step content.
                    ====================================== */}

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      bottom-[-28px]
                      left-8
                      top-16
                      w-px
                      -translate-x-1/2

                      bg-linear-to-b
                      from-[#E6C18C]
                      to-[#F1E5D3]

                      sm:hidden
                    "
                  />
                )}

                {/* ======================================
                    MAIN STEP CONTENT
                    ====================================== */}

                <div
                  className="
                    relative
                    flex
                    min-w-0
                    items-start
                    gap-4

                    sm:gap-4

                    lg:gap-3

                    xl:gap-4
                  "
                >
                  {/* ====================================
                      ICON AND NUMBER
                      ==================================== */}

                  <div
                    className="
                      relative
                      z-10
                      shrink-0
                    "
                  >
                    {/* ICON CIRCLE */}

                    <div
                      className="
                        relative
                        flex
                        h-16
                        w-16
                        shrink-0
                        items-center
                        justify-center
                        rounded-full

                        border
                        border-[#F0DABB]

                        bg-linear-to-br
                        from-[#FFFAF2]
                        via-[#FFF7EB]
                        to-[#FFF2DE]

                        text-[#C9790B]

                        shadow-[0_6px_20px_rgba(91,55,16,0.06)]

                        transition-[transform,border-color,box-shadow]
                        duration-300

                        sm:h-20
                        sm:w-20

                        lg:h-18
                        lg:w-18

                        xl:h-20
                        xl:w-20

                        lg:group-hover:border-[#E9BB76]
                        lg:group-hover:shadow-[0_10px_26px_rgba(201,121,11,0.13)]

                        motion-safe:lg:group-hover:-translate-y-0.75

                        motion-reduce:transform-none
                        motion-reduce:transition-none
                      "
                    >
                      {/* DECORATIVE INNER CIRCLE */}

                      <span
                        aria-hidden="true"
                        className="
                          pointer-events-none
                          absolute
                          inset-1.5
                          rounded-full
                          border
                          border-[#F8E9D2]/80
                        "
                      />

                      {/* STEP ICON */}

                      <Icon
                        size={28}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="
                          relative
                          z-10
                          shrink-0

                          transition-transform
                          duration-300

                          sm:h-8
                          sm:w-8

                          lg:h-7
                          lg:w-7

                          xl:h-8
                          xl:w-8

                          motion-safe:lg:group-hover:scale-110

                          motion-reduce:transform-none
                          motion-reduce:transition-none
                        "
                      />
                    </div>

                    {/* ==================================
                        DESKTOP NUMBER BADGE

                        Hidden on mobile to avoid
                        repeating the step number.
                        ================================== */}

                    <span
                      aria-hidden="true"
                      className="
                        absolute
                        -right-1
                        -top-1.25
                        z-20
                        hidden
                        h-6.25
                        min-w-6.25
                        items-center
                        justify-center
                        rounded-full

                        border-2
                        border-white

                        bg-linear-to-br
                        from-[#E99715]
                        to-[#BD6800]

                        px-1

                        text-[10px]
                        font-bold
                        text-white

                        shadow-[0_3px_8px_rgba(201,121,11,0.16)]

                        lg:flex
                      "
                    >
                      {step.number}
                    </span>
                  </div>

                  {/* ====================================
                      STEP TEXT CONTENT
                      ==================================== */}

                  <div
                    className="
                      min-w-0
                      flex-1
                      pt-0.5

                      sm:pt-1
                    "
                  >
                    {/* STEP NUMBER */}

                    <p
                      aria-hidden="true"
                      className="
                        text-[12px]
                        font-bold
                        uppercase
                        leading-relaxed
                        tracking-[0.12em]
                        text-[#A85F08]

                        lg:text-[10px]
                        lg:tracking-[0.13em]
                        lg:text-[#C9790B]
                      "
                    >
                      <span className="lg:hidden">
                        Step{" "}
                      </span>

                      {step.number}
                    </p>

                    {/* ==================================
                        STEP TITLE
                        ================================== */}

                    <h3
                      className="
                        mt-1
                        text-[18px]
                        font-bold
                        leading-[1.35]
                        tracking-[-0.015em]
                        text-[#222222]

                        transition-colors
                        duration-300

                        sm:text-[18px]

                        lg:mt-1.5
                        lg:text-[14px]

                        xl:text-[16px]

                        lg:group-hover:text-[#B96D07]
                      "
                    >
                      {step.title}
                    </h3>

                    {/* ==================================
                        STEP DESCRIPTION
                        ================================== */}

                    <p
                      className="
                        mt-2
                        min-w-0
                        max-w-none

                        text-[15px]
                        leading-[1.65]
                        text-[#666666]

                        wrap-break-word

                        sm:text-[15px]

                        lg:max-w-58.75
                        lg:text-[11px]
                        lg:leading-[1.7]
                        lg:text-[#777777]

                        xl:text-[12px]
                      "
                    >
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* ======================================
                    DESKTOP HORIZONTAL CONNECTOR
                    ====================================== */}

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      -right-3.75
                      top-6.5
                      hidden
                      items-center
                      justify-center

                      lg:flex

                      xl:-right-4.75
                    "
                  >
                    <ArrowRight
                      size={17}
                      strokeWidth={1.7}
                      className="text-[#D4B78E]"
                    />
                  </div>
                )}

                {/* ======================================
                    DESKTOP HOVER UNDERLINE
                    ====================================== */}

                <div
                  aria-hidden="true"
                  className="
                    mt-5
                    hidden
                    h-0.5
                    w-0
                    rounded-full

                    bg-linear-to-r
                    from-[#E7AB57]
                    to-transparent

                    transition-[width]
                    duration-500

                    group-hover:w-[60%]

                    motion-reduce:transition-none

                    lg:block
                  "
                />
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
