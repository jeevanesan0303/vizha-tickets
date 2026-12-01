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
   STATISTICS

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
   ANIMATED NUMBER
========================================================== */

function AnimatedValue({
  value,
  reducedMotion,
}: {
  value: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const inView = useInView(ref, {
    once: true,
  });

  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (
      !inView ||
      reducedMotion ||
      value === "24/7"
    ) {
      setDisplay(value);
      return;
    }

    const target = Number(
      value.replace(/[^0-9]/g, "")
    );

    const suffix = value.endsWith("+")
      ? "+"
      : value.endsWith("%")
      ? "%"
      : "";

    const controls = animate(0, target, {
      duration: 1.4,
      ease: "easeOut",

      onUpdate: (current) =>
        setDisplay(
          Math.round(current).toLocaleString(
            "en-US"
          ) + suffix
        ),
    });

    return () => controls.stop();
  }, [inView, reducedMotion, value]);

  return (
    <span ref={ref}>
      <span className="sr-only">
        {value}
      </span>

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
        w-full
        py-1
      "
    >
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
          amount: 0.15,
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.55,
          ease: "easeOut",
        }}
        className="
          grid
          grid-cols-2
          overflow-visible
          rounded-2xl
          border
          border-[#42301b]
          bg-[#17120c]
          shadow-[0_8px_24px_rgba(32,20,9,0.13)]
          lg:grid-cols-4
          lg:rounded-[18px]
        "
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`
                group
                relative
                flex
                min-h-20.5
                min-w-0
                items-center
                justify-center
                gap-2.5
                rounded-[15px]
                px-2.5
                py-3
                transition-all
                duration-300
                ease-out

                hover:z-10
                hover:bg-[#302217]
                hover:shadow-[0_8px_20px_rgba(242,155,25,0.18)]
                hover:ring-1
                hover:ring-[#ffad26]/60

                motion-safe:hover:-translate-y-1.5

                sm:min-h-22.5
                sm:gap-3
                sm:px-4

                lg:min-h-24
                lg:gap-3.5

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
              {/* STAT ICON */}

              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[#f29b19]/10
                  transition-all
                  duration-300

                  group-hover:bg-[#f29b19]/25
                  group-hover:shadow-[0_0_18px_rgba(242,155,25,0.30)]

                  motion-safe:group-hover:scale-110

                  sm:h-10
                  sm:w-10

                  lg:h-10.5
                  lg:w-10.5
                "
              >
                <Icon
                  size={24}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="
                    text-[#ff9e12]
                    sm:h-6.5
                    sm:w-6.5
                  "
                />
              </div>

              {/* STAT CONTENT */}

              <div className="min-w-0">
                {/* ANIMATED NUMBER */}

                <p
                  className="
                    origin-left
                    text-[19px]
                    font-extrabold
                    leading-tight
                    tracking-[-0.03em]
                    text-[#ffad26]
                    transition-transform
                    duration-300

                    motion-safe:group-hover:-translate-y-0.5
                    motion-safe:group-hover:scale-105

                    sm:text-[24px]
                    xl:text-[28px]
                  "
                >
                  <AnimatedValue
                    value={stat.value}
                    reducedMotion={reducedMotion}
                  />
                </p>

                {/* STAT LABEL */}

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    font-medium
                    leading-[1.4]
                    text-white/90
                    sm:text-[11px]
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