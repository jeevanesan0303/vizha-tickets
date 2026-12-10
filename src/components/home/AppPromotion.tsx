
"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  Apple,
  CreditCard,
  Download,
  QrCode,
  ShieldCheck,
  Ticket,
  Zap,
  Smartphone,
} from "lucide-react";

/* ==========================================================
   VIZHATICKETS — APP PROMOTION
   Compact mobile layout
   Original tablet and desktop layout
========================================================== */

const APP_BACKGROUND = "/images/app/app-promotion-bg.png";

const benefits = [
  {
    icon: Ticket,
    title: "Easy Booking",
    description: "Find and book events in just a few taps.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description: "Safe and reliable ticket payments.",
  },
  {
    icon: QrCode,
    title: "Instant Tickets",
    description: "Get your digital ticket instantly.",
  },
  {
    icon: Zap,
    title: "Exclusive Offers",
    description: "Discover special deals and offers.",
  },
] as const;

/* Replace null when the official apps are published. */

const APP_STORE_URL: string | null = null;
const GOOGLE_PLAY_URL: string | null = null;

interface StoreButtonProps {
  store: "apple" | "google";
  href: string | null;
}

/* ==========================================================
   STORE BUTTON
========================================================== */

function StoreButton({ store, href }: StoreButtonProps) {
  const isApple = store === "apple";
  const label = isApple ? "App Store" : "Google Play";

  const content = (
    <>
      {isApple ? (
        <Apple
          size={24}
          strokeWidth={1.8}
          aria-hidden="true"
          className="shrink-0 text-white max-md:h-5 max-md:w-5"
        />
      ) : (
        <Download
          size={23}
          strokeWidth={1.8}
          aria-hidden="true"
          className="shrink-0 text-[#f0a13a] max-md:h-5 max-md:w-5"
        />
      )}

      <span className="flex min-w-0 flex-col text-left">
        <span
          className="
            text-[11px] font-medium leading-tight text-white/75
            lg:text-[9px] lg:uppercase lg:tracking-[0.06em]
          "
        >
          {!href
            ? "Coming soon"
            : isApple
              ? "Download on the"
              : "Get it on"}
        </span>

        <span
          className="
            mt-0.5 whitespace-nowrap
            text-[13px] font-bold leading-tight text-white
            md:mt-1 md:text-[16px]
            lg:mt-0.5 lg:text-[15px]
          "
        >
          {label}
        </span>
      </span>
    </>
  );

  const baseClassName = `
    group inline-flex
    min-h-[48px] w-full min-w-0
    items-center justify-center
    gap-2 rounded-[10px]
    border border-white/25
    bg-black/65 px-2 py-2
    shadow-[0_6px_20px_rgba(0,0,0,0.22)]
    backdrop-blur-md
    transition-all duration-300
    md:min-h-[56px] md:gap-3
    md:rounded-[12px] md:px-3 md:py-3
    lg:min-h-[52px] lg:w-auto
    lg:min-w-[155px] lg:gap-2.5
    lg:px-4 lg:py-2
  `;

  if (!href) {
    return (
      <button
        type="button"
        disabled
        title={`${label} — Coming soon`}
        aria-label={`${label} download coming soon`}
        className={`
          ${baseClassName}
          cursor-not-allowed border-white/15 opacity-80
        `}
      >
        {content}
      </button>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Download VizhaTickets on ${
        isApple ? "the App Store" : "Google Play"
      }`}
      className={`
        ${baseClassName}
        hover:-translate-y-0.5
        hover:border-[#f0a13a]/70
        hover:bg-black/85
        hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)]
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#f0a13a]
        motion-reduce:transform-none
        motion-reduce:transition-none
      `}
    >
      {content}
    </a>
  );
}

/* ==========================================================
   MAIN COMPONENT
========================================================== */

export default function AppPromotion() {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion === true;

  const appComingSoon =
    !APP_STORE_URL && !GOOGLE_PLAY_URL;

  return (
    <section
      aria-labelledby="vizha-app-title"
      className="
        vizha-app-promotion
        relative isolate
        w-full min-w-0 overflow-hidden
        bg-[#0d0907]
      "
    >
      {/* DESKTOP CINEMATIC BACKGROUND */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-0
          hidden bg-cover bg-center bg-no-repeat
          lg:block
        "
        style={{
          backgroundImage: `url('${APP_BACKGROUND}')`,
        }}
      />

      {/* DESKTOP OVERLAY */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-1
          hidden bg-black/20 lg:block
        "
      />

      {/* DESKTOP READABILITY GRADIENT */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-2
          hidden
          bg-linear-to-r
          from-black/5 via-black/25 to-black/85
          lg:block
        "
      />

      {/* MOBILE AND TABLET BACKGROUND */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-0 lg:hidden
        "
        style={{
          background: `
            radial-gradient(
              ellipse at 85% 0%,
              rgba(201, 121, 11, 0.14),
              transparent 48%
            ),
            radial-gradient(
              ellipse at 0% 70%,
              rgba(120, 46, 8, 0.12),
              transparent 50%
            ),
            linear-gradient(
              180deg,
              #1b100b 0%,
              #100a07 45%,
              #0d0907 100%
            )
          `,
        }}
      />

      {/* GOLDEN LIGHT */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -right-28 top-[10%] z-2
          h-70 w-70 rounded-full
          bg-[#d17a13]/10 blur-[90px]
          lg:h-85 lg:w-85
        "
      />

      {/* MAIN CONTAINER */}

      <div className="vizha-container relative z-10 mx-auto min-w-0">
        <div
          className="
            grid min-w-0 grid-cols-1 items-start
            py-7
            md:py-12
            lg:min-h-127.5
            lg:grid-cols-[0.9fr_1.1fr]
            lg:items-center lg:py-10
            xl:min-h-132.5
            xl:grid-cols-[0.95fr_1.05fr]
            xl:py-11
            2xl:min-h-137.5
          "
        >
          {/* DESKTOP IMAGE SPACE */}

          <div
            aria-hidden="true"
            className="hidden lg:block"
          />

          {/* PROMOTIONAL CONTENT */}

          <motion.div
            initial={
              reducedMotion
                ? false
                : { opacity: 0, x: 20 }
            }
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative z-20 mx-auto
              w-full min-w-0 max-w-190
              lg:ml-auto lg:mr-0 lg:pl-4
              xl:pl-7
            "
          >
            {/* EYEBROW */}

            <div
              className="
                mb-3 flex items-center justify-center gap-2.5
                md:mb-4 md:gap-3
                lg:mb-3 lg:justify-start
              "
            >
              <span
                aria-hidden="true"
                className="
                  h-px w-5 shrink-0
                  bg-linear-to-r
                  from-[#f0a13a] to-[#bc6a09]
                  md:w-7
                "
              />

              <p
                className="
                  text-[11px] font-bold uppercase
                  tracking-[0.12em] text-[#f4ae4e]
                  md:text-[13px]
                  lg:text-[11px] lg:tracking-[0.18em]
                "
              >
                Your Events, Anywhere
              </p>

              <span
                aria-hidden="true"
                className="
                  h-px w-5 shrink-0
                  bg-linear-to-l
                  from-[#f0a13a] to-[#bc6a09]
                  md:w-7 lg:hidden
                "
              />
            </div>

            {/* MAIN HEADING */}

            <h2
              id="vizha-app-title"
              className="
                text-center font-serif
                text-[clamp(1.25rem,6vw,1.75rem)]
                font-bold leading-[1.2]
                tracking-[-0.035em] text-white
                md:text-[clamp(1.75rem,7.5vw,2.125rem)]
                lg:text-left
                lg:text-[clamp(1.9rem,3vw,3.1rem)]
                lg:leading-[1.16]
              "
            >
              {/* COMPACT MOBILE HEADING */}

              <span className="block md:hidden">
                Your Events. Your Tickets.
              </span>

              {/* ORIGINAL TABLET HEADING */}

              <span className="hidden md:block lg:hidden">
                Your Events.
              </span>

              <span className="hidden md:block lg:hidden">
                Your Tickets.
              </span>

              {/* ORIGINAL DESKTOP HEADING */}

              <span className="hidden lg:block">
                Your Events. Your Tickets.
              </span>

              <span
                className="
                  mt-1 block text-[#f0a13a]
                  md:mt-2 lg:mt-1
                "
              >
                All in One App.
              </span>
            </h2>

            {/* SHORT MOBILE DESCRIPTION */}

            <p
              className="
                mx-auto mt-3 max-w-85
                text-center text-[14px]
                leading-[1.6] text-white/85
                md:hidden
              "
            >
              Discover events, book tickets and manage
              your experiences on the go.
            </p>

            {/* ORIGINAL TABLET AND DESKTOP DESCRIPTION */}

            <p
              className="
                mx-auto mt-4 hidden max-w-142.5
                text-center text-[16px]
                leading-[1.7] text-white/85
                md:block
                lg:mx-0 lg:mt-3
                lg:text-left lg:text-[14px]
              "
            >
              Discover, book, and manage unforgettable
              experiences wherever you go. Your favourite
              events and digital tickets, all in one place.
            </p>

            {/* COMPACT MOBILE COMING SOON BADGE */}

            {appComingSoon && (
              <div className="mt-3 flex justify-center md:hidden">
                <span
                  className="
                    inline-flex items-center justify-center
                    gap-1.5 rounded-full
                    border border-[#f0a13a]/30
                    bg-[#f0a13a]/10
                    px-3 py-1.5
                    text-[12px] font-semibold
                    text-[#ffd08c]
                  "
                >
                  <Smartphone
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0 text-[#f0a13a]"
                  />

                  Mobile App Coming Soon
                </span>
              </div>
            )}

            {/* MOBILE PHONE ARTWORK */}

            <motion.div
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 12 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: reducedMotion ? 0 : 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                relative mx-auto mt-4
                w-full min-w-0 max-w-105
                overflow-hidden rounded-xl
                border border-[#f0a13a]/20
                bg-[#100a07]
                shadow-[0_8px_24px_rgba(0,0,0,0.2)]
                md:hidden
              "
            >
              <img
                src={APP_BACKGROUND}
                alt="Preview of the VizhaTickets mobile app showing digital tickets and smartphone screens"
                loading="lazy"
                decoding="async"
                draggable={false}
                className="
                  block h-auto w-full max-w-full
                  object-contain object-center select-none
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-x-0 top-0 h-px
                  bg-linear-to-r
                  from-transparent
                  via-[#f0a13a]/50
                  to-transparent
                "
              />
            </motion.div>

            {/* ORIGINAL TABLET AVAILABILITY BOX */}

            {appComingSoon && (
              <div
                className="
                  mt-5 hidden items-start gap-3
                  rounded-[14px]
                  border border-[#f0a13a]/30
                  bg-[#f0a13a]/8 p-4
                  md:flex lg:hidden
                "
              >
                <div
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-[10px]
                    bg-[#f0a13a]/15
                    text-[#f0a13a]
                  "
                >
                  <Smartphone
                    size={21}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <p
                    className="
                      text-[15px] font-bold
                      leading-snug text-[#ffd08c]
                    "
                  >
                    Mobile app coming soon
                  </p>

                  <p
                    className="
                      mt-1 text-[14px]
                      leading-relaxed text-white/75
                    "
                  >
                    Available for iOS and Android
                    after the official launch.
                  </p>
                </div>
              </div>
            )}

            {/* APP STORE BUTTONS */}

            <div
              className="
                vizha-app-store-grid
                mx-auto mt-4 grid w-full
                min-w-0 max-w-105
                grid-cols-2 gap-2
                md:max-w-none md:gap-3
                lg:mx-0 lg:mt-5
                lg:flex lg:flex-wrap lg:items-center
              "
            >
              <StoreButton
                store="apple"
                href={APP_STORE_URL}
              />

              <StoreButton
                store="google"
                href={GOOGLE_PLAY_URL}
              />
            </div>

            {/* DESKTOP COMING SOON MESSAGE */}

            {appComingSoon && (
              <p
                className="
                  mt-2 hidden text-[12px]
                  font-medium tracking-wide
                  text-[#f2bb76] lg:block
                "
              >
                Mobile app coming soon.
              </p>
            )}

            {/* BENEFIT FEATURES
                Hidden on mobile.
                Original tablet and desktop layout retained.
            */}

            <div
              className="
                relative isolate mt-7 hidden grid-cols-2 gap-4
                md:grid
                lg:mt-7 lg:gap-x-4 lg:gap-y-4
                xl:grid-cols-4 xl:gap-x-4
              "
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -inset-y-4 -z-10 hidden lg:block"
                style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.48) 55%, transparent 100%)" }}
              />
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 12 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.4,
                      delay: reducedMotion ? 0 : index * 0.06,
                    }}
                    className="
                      group/feature
                      flex min-w-0 flex-col
                      bg-transparent p-0
                    "
                  >
                    <div
                      className="
                        mb-3 flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-[11px]
                        border border-[#d48a29]/55
                        bg-[#38240f] text-[#ffb648]
                        shadow-[0_4px_12px_rgba(0,0,0,0.12)]
                        backdrop-blur-sm
                        transition-all duration-300
                        group-hover/feature:border-[#f0a13a]/80
                        group-hover/feature:bg-[#d17a13]/15
                        lg:mb-3 lg:h-11 lg:w-11
                        lg:group-hover/feature:-translate-y-0.5
                        motion-reduce:transform-none
                        motion-reduce:transition-none
                      "
                    >
                      <Icon
                        size={24}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </div>

                    <h3
                      className="
                        text-[16px] font-bold
                        leading-[1.4] text-white
                        wrap-break-word
                        lg:text-[16px]
                      "
                      style={{ textShadow: "0 2px 5px rgba(0,0,0,0.95)" }}
                    >
                      {benefit.title}
                    </h3>

                    <p
                      className="
                        mt-1.5 text-[14px]
                        font-medium leading-[1.6] text-[#F5EEE5]
                        wrap-break-word
                        lg:mt-1.5 lg:text-[14px] lg:leading-[1.6]
                      "
                      style={{ textShadow: "0 1px 4px #000, 0 2px 6px rgba(0,0,0,0.9)" }}
                    >
                      {benefit.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* TRUST MESSAGE
                Hidden on mobile only.
            */}

            <div
              className="
                mt-6 hidden items-start gap-2.5
                border-t border-white/15 pt-4
                text-[14px] leading-[1.6]
                text-white/75
                md:flex
                lg:mt-5 lg:gap-2
                lg:pt-3 lg:text-[11px]
              "
            >
              <ShieldCheck
                size={19}
                strokeWidth={1.8}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#f0a13a]"
              />

              <span>
                Secure, fast, and designed for event
                lovers everywhere.
              </span>
            </div>
          </motion.div>

          {/* ORIGINAL TABLET ARTWORK
              Mobile artwork is displayed above the store buttons.
              Desktop artwork remains in the background.
          */}

          <motion.div
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: reducedMotion ? 0 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative mx-auto mt-9
              hidden w-full min-w-0 max-w-180
              overflow-hidden rounded-[18px]
              border border-[#f0a13a]/20
              bg-[#100a07]
              shadow-[0_15px_45px_rgba(0,0,0,0.25)]
              md:block lg:hidden
            "
          >
            <img
              src={APP_BACKGROUND}
              alt="Preview of the VizhaTickets mobile app showing digital tickets and smartphone screens"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="
                block h-auto w-full max-w-full
                object-contain object-center select-none
              "
            />

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-x-0 top-0 h-px
                bg-linear-to-r
                from-transparent
                via-[#f0a13a]/50
                to-transparent
              "
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
