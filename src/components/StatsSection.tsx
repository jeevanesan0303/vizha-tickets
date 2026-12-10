
"use client";

import { useEffect, useRef, useState } from "react";

import {
  animate,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";

import {
  Users,
  CalendarDays,
  ShieldCheck,
  Headset,
} from "lucide-react";

/* ==========================================================
   VIZHATICKETS — STATISTICS SECTION

   RESPONSIVE IMPROVEMENTS
   ----------------------------------------------------------
   - Mobile 2 x 2 grid
   - Improved number typography
   - Readable statistics labels
   - Vertically centered mobile layout
   - Consistent icon sizes
   - Improved spacing and alignment
   - No horizontal overflow
   - Preserved desktop layout
   - Preserved number animations
   - Reduced motion accessibility
   ========================================================== */

/* ==========================================================
   STATISTICS DATA

   These are placeholder marketing figures.
   Replace them with verified information before launch.
   ========================================================== */

const stats = [
  {
    value: "50,000+",
    label: "Happy Attendees",
    icon: Users,
  },
  {
    value: "250+",
    label: "Events Hosted",
    icon: CalendarDays,
  },
  {
    value: "100%",
    label: "Secure Digital Tickets",
    icon: ShieldCheck,
  },
  {
    value: "24/7",
    label: "Customer Support",
    icon: Headset,
  },
] as const;

/* ==========================================================
   ANIMATED VALUE PROPS
   ========================================================== */

interface AnimatedValueProps {
  value: string;
  reducedMotion: boolean;
}

/* ==========================================================
   ANIMATED NUMBER
   ========================================================== */

function AnimatedValue({
  value,
  reducedMotion,
}: AnimatedValueProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const inView = useInView(ref, {
    once: true,
    amount: 0.2,
  });

  const [display, setDisplay] = useState(value);

  useEffect(() => {
    /* Respect reduced motion preferences */

    if (reducedMotion || value === "24/7") {
      setDisplay(value);
      return;
    }

    /* Wait until the number becomes visible */

    if (!inView) {
      return;
    }

    /* Extract the numeric value */

    const target = Number(
      value.replace(/[^0-9]/g, "")
    );

    /* Prevent invalid number animations */

    if (!Number.isFinite(target)) {
      setDisplay(value);
      return;
    }

    /* Preserve the original suffix */

    const suffix = value.endsWith("+")
      ? "+"
      : value.endsWith("%")
        ? "%"
        : "";

    /* Start the counter animation */

    const controls = animate(0, target, {
      duration: 1.4,
      ease: "easeOut",

      onUpdate: (current) => {
        setDisplay(
          Math.round(current).toLocaleString(
            "en-US"
          ) + suffix
        );
      },

      onComplete: () => {
        setDisplay(value);
      },
    });

    /* Clean up animation on unmount */

    return () => {
      controls.stop();
    };
  }, [inView, reducedMotion, value]);

  return (
    <span
      ref={ref}
      className="inline-block tabular-nums"
    >
      {/* Accessible final value */}

      <span className="sr-only">
        {value}
      </span>

      {/* Visual animated value */}

      <span aria-hidden="true">
        {display}
      </span>
    </span>
  );
}

/* ==========================================================
   STATISTICS SECTION
   ========================================================== */

export default function StatsSection() {
  const reducedMotion =
    useReducedMotion() === true;

  return (
    <div
      className="
        vizha-container
        relative
        z-30
        mx-auto
        min-w-0
        py-2
        sm:py-2
        lg:py-1
      "
    >
      {/* ================================================
          STATISTICS GRID
          ================================================ */}

      <motion.div
        role="list"
        aria-label="VizhaTickets platform statistics"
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
          amount: 0.15,
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.55,
          ease: "easeOut",
        }}
        className="
          grid
          w-full
          min-w-0
          grid-cols-2
          overflow-hidden
          rounded-[18px]
          border
          border-[#42301B]
          bg-[#17120C]
          shadow-[0_8px_24px_rgba(32,20,9,0.13)]

          sm:rounded-[20px]

          lg:grid-cols-4
          lg:overflow-visible
          lg:rounded-[18px]
        "
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              role="listitem"
              className={`
                group
                relative
                flex
                min-h-34
                min-w-0
                flex-col
                items-center
                justify-center
                gap-2.5
                px-2
                py-4
                text-center

                transition-[background-color,box-shadow,transform]
                duration-300
                ease-out

                sm:min-h-36.25
                sm:gap-3
                sm:px-4
                sm:py-5

                lg:min-h-24
                lg:flex-row
                lg:gap-3.5
                lg:rounded-[15px]
                lg:px-4
                lg:py-3
                lg:text-left

                lg:hover:z-10
                lg:hover:bg-[#302217]
                lg:hover:shadow-[0_8px_20px_rgba(242,155,25,0.18)]
                lg:hover:ring-1
                lg:hover:ring-[#FFAD26]/60

                motion-safe:lg:hover:-translate-y-1.5

                motion-reduce:transition-none
                motion-reduce:transform-none

                ${
                  index % 2 === 1
                    ? "border-l border-white/10 lg:border-l-0"
                    : ""
                }

                ${
                  index >= 2
                    ? "border-t border-white/10 lg:border-t-0"
                    : ""
                }

                ${
                  index > 0
                    ? "lg:border-l lg:border-white/15"
                    : ""
                }
              `}
            >
              {/* ========================================
                  STAT ICON
                  ======================================== */}

              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[#F29B19]/10

                  transition-[background-color,box-shadow,transform]
                  duration-300

                  sm:h-12
                  sm:w-12

                  lg:h-10.5
                  lg:w-10.5

                  lg:group-hover:bg-[#F29B19]/25
                  lg:group-hover:shadow-[0_0_18px_rgba(242,155,25,0.30)]

                  motion-safe:lg:group-hover:scale-110

                  motion-reduce:transition-none
                  motion-reduce:transform-none
                "
              >
                <Icon
                  size={25}
                  strokeWidth={1.9}
                  aria-hidden="true"
                  className="
                    shrink-0
                    text-[#FF9E12]

                    sm:h-7
                    sm:w-7

                    lg:h-6.5
                    lg:w-6.5
                  "
                />
              </div>

              {/* ========================================
                  STAT CONTENT
                  ======================================== */}

              <div
                className="
                  w-full
                  min-w-0
                  text-center

                  lg:w-auto
                  lg:text-left
                "
              >
                {/* ======================================
                    ANIMATED NUMBER
                    ====================================== */}

                <p
                  className="
                    origin-center
                    whitespace-nowrap
                    text-[clamp(1.625rem,7vw,1.875rem)]
                    font-extrabold
                    leading-[1.15]
                    tracking-[-0.035em]
                    tabular-nums
                    text-[#FFAD26]

                    transition-transform
                    duration-300

                    sm:text-[32px]

                    lg:origin-left
                    lg:text-[24px]

                    xl:text-[28px]

                    motion-safe:lg:group-hover:-translate-y-0.5
                    motion-safe:lg:group-hover:scale-105

                    motion-reduce:transition-none
                    motion-reduce:transform-none
                  "
                >
                  <AnimatedValue
                    value={stat.value}
                    reducedMotion={reducedMotion}
                  />
                </p>

                {/* ======================================
                    STAT LABEL
                    ====================================== */}

                <p
                  className="
                    mx-auto
                    mt-1.5
                    max-w-40
                    text-[13px]
                    font-medium
                    leading-normal
                    text-white/90

                    sm:text-[14px]

                    lg:mx-0
                    lg:mt-0.5
                    lg:max-w-none
                    lg:text-[11px]
                    lg:leading-[1.4]

                    xl:text-[12px]
                  "
                >
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
