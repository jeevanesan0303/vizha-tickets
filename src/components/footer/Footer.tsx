
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useId,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

import { Link } from "react-router-dom";

import {
  Mail,
  MapPin,
  Phone,
  Apple,
  ArrowUpRight,
  ArrowRight,
  Send,
  ChevronDown,
  Smartphone,
} from "lucide-react";

/* ==========================================================
   VIZHATICKETS — RESPONSIVE FOOTER

   React + Vite + TypeScript + React Router + Tailwind CSS

   FEATURES:
   ----------------------------------------------------------
   - Mobile collapsible navigation
   - Accessible accordion controls
   - Improved mobile typography
   - Minimum 44px mobile touch targets
   - Preserved desktop five-column layout
   - Original Tamil logo
   - Original social media links
   - Original organizer navigation
   - App availability status
   - Festival background
   - Decorative golden waves
   - Reduced motion accessibility
   ========================================================== */

/* ==========================================================
   SOCIAL ICON TYPES
   ========================================================== */

type SocialIconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

/* ==========================================================
   INSTAGRAM ICON
   ========================================================== */

function InstagramIcon({
  size = 18,
  strokeWidth = 1.8,
  className,
}: SocialIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
      />

      <circle
        cx="17.5"
        cy="6.5"
        r="0.8"
        fill="currentColor"
      />
    </svg>
  );
}

/* ==========================================================
   FACEBOOK ICON
   ========================================================== */

function FacebookIcon({
  size = 18,
  className,
}: SocialIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M13.4 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v1.9H7v3.1h2.7v8h3.7Z"
      />
    </svg>
  );
}

/* ==========================================================
   FOOTER NAVIGATION LINKS
   ========================================================== */

const exploreLinks = [
  {
    label: "Events",
    to: "/events",
  },
  {
    label: "Categories",
    to: "/categories",
  },
  {
    label: "About Us",
    to: "/about",
  },
];

const supportLinks = [
  {
    label: "Contact Us",
    to: "/contact",
  },
  {
    label: "Terms & Conditions",
    to: "/terms",
  },
  {
    label: "Privacy Policy",
    to: "/privacy",
  },
];

const organizerLinks = [
  {
    label: "Contact Us",
    to: "/organizer-request",
  },
];

/* ==========================================================
   SOCIAL MEDIA LINKS

   Replace generic URLs with official VizhaTickets
   social media profile URLs when available.
   ========================================================== */

const socialLinks = [
  {
    label: "Instagram",
    href: "https://instagram.com/",
    Icon: InstagramIcon,
  },
  {
    label: "Facebook",
    href: "https://facebook.com/",
    Icon: FacebookIcon,
  },
];

/* ==========================================================
   APP STORE CONFIGURATION

   Keep null until official application links
   are available.
   ========================================================== */

const APP_STORE_URL: string | null = null;

const GOOGLE_PLAY_URL: string | null = null;

/* ==========================================================
   SHARED STYLES
   ========================================================== */

const CONTACT_LINK_CLASS = `
  vizha-footer-contact group flex min-h-11 min-w-0 items-center
  gap-2.5 rounded-md text-[15px] leading-relaxed text-white/90
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-[#ffb800] lg:min-h-8 lg:text-sm
`;

const CONTACT_ICON_CLASS = `
  vizha-footer-contact-icon flex h-9 w-9 shrink-0 items-center
  justify-center rounded-full border border-[#ffb800]
  text-[#ffb800] lg:h-8 lg:w-8
`;

const CONTACT_ANIMATION_CSS = `
  .vizha-footer-contact, .vizha-footer-contact-icon,
  .vizha-footer-contact-label {
    transition: color .25s ease, background-color .25s ease,
      box-shadow .25s ease, transform .25s ease;
  }
  @media (hover: hover) and (pointer: fine) {
    .vizha-footer-contact:hover { color: #ffca65; }
    .vizha-footer-contact:hover .vizha-footer-contact-icon {
      background-color: #ffb800; color: #171006;
      box-shadow: 0 0 16px rgba(255,184,0,.35);
    }
    .vizha-footer-contact:hover .vizha-footer-contact-label {
      transform: translateX(4px);
    }
    .vizha-footer-contact:hover .vizha-contact-mail { animation: vizhaMail .45s ease; }
    .vizha-footer-contact:hover .vizha-contact-phone { animation: vizhaPhone .55s ease; }
    .vizha-footer-contact:hover .vizha-contact-pin { animation: vizhaPin .5s ease; }
  }
  .vizha-footer-contact:focus-visible { color: #ffca65; }
  .vizha-footer-contact:focus-visible .vizha-footer-contact-icon {
    background-color: #ffb800; color: #171006;
  }
  @keyframes vizhaMail { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-14deg); } }
  @keyframes vizhaPhone { 0%,100% { transform: rotate(0); } 20%,60% { transform: rotate(-15deg); } 40%,80% { transform: rotate(15deg); } }
  @keyframes vizhaPin { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-4px); } 70% { transform: translateY(-1px); } }
  @media (prefers-reduced-motion: reduce) {
    .vizha-footer-contact, .vizha-footer-contact * {
      animation: none !important; transition: none !important;
      transform: none !important;
    }
  }
`;

/* ==========================================================
   DESKTOP FOOTER HEADING
   ========================================================== */

function FooterHeading({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="mb-4">
      <h3
        className="
          text-base
          font-bold
          tracking-tight
          text-white

          sm:text-lg
        "
      >
        {children}
      </h3>

      <span
        aria-hidden="true"
        className="
          mt-2
          block
          h-1
          w-10
          rounded-full

          bg-linear-to-r
          from-[#ffbd18]
          to-[#ff8500]
        "
      />
    </div>
  );
}

/* ==========================================================
   ANIMATED FOOTER LINK
   ========================================================== */

interface FooterLinkProps {
  to: string;
  children: ReactNode;
  className?: string;
}

function FooterLink({
  to,
  children,
  className = "",
}: FooterLinkProps) {
  return (
    <Link
      to={to}
      className={`
        group
        relative
        inline-flex
        min-h-11
        min-w-0
        max-w-full
        items-center
        rounded-sm

        text-[15px]
        leading-relaxed
        text-white/85

        touch-manipulation
        transition-colors
        duration-200

        hover:text-[#ffb800]

        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#ffb800]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[#080705]

        lg:min-h-0
        lg:text-sm

        ${className}
      `}
    >
      <span className="relative z-10 min-w-0 wrap-break-word">
        {children}
      </span>

      {/* LEFT UNDERLINE ANIMATION */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-0.5
          left-0
          hidden
          h-0.5
          w-[calc(50%+1px)]
          origin-left
          scale-x-0
          rounded-l-full

          bg-linear-to-r
          from-[#ff8500]
          to-[#ffb800]

          shadow-[0_0_8px_rgba(255,184,0,0.6)]

          transition-transform
          duration-300
          ease-out

          lg:block
          lg:group-hover:scale-x-100

          motion-reduce:transition-none
        "
      />

      {/* RIGHT UNDERLINE ANIMATION */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-0.5
          right-0
          hidden
          h-0.5
          w-[calc(50%+1px)]
          origin-right
          scale-x-0
          rounded-r-full

          bg-linear-to-l
          from-[#ff8500]
          to-[#ffb800]

          shadow-[0_0_8px_rgba(255,184,0,0.6)]

          transition-transform
          duration-300
          ease-out

          lg:block
          lg:group-hover:scale-x-100

          motion-reduce:transition-none
        "
      />
    </Link>
  );
}

/* ==========================================================
   RESPONSIVE FOOTER ACCORDION

   Mobile:
   Collapsible navigation.

   Desktop:
   Always expanded, original column layout.
   ========================================================== */

interface FooterSectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

function FooterSection({
  title,
  children,
  defaultOpen = false,
  className = "",
}: FooterSectionProps) {
  const [isOpen, setIsOpen] =
    useState(defaultOpen);

  const contentId = useId();

  const buttonId = useId();

  return (
    <div
      className={`
        min-w-0
        border-b
        border-white/15

        lg:border-b-0
        lg:border-l
        lg:border-white/10
        lg:pl-6

        ${className}
      `}
    >
      {/* MOBILE ACCORDION HEADING */}

      <h3 className="lg:hidden">
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() =>
            setIsOpen((current) => !current)
          }
          className="
            flex
            min-h-14
            w-full
            min-w-0
            items-center
            justify-between
            gap-3
            rounded-md

            py-3

            text-left
            text-[17px]
            font-semibold
            text-white

            touch-manipulation
            transition-colors
            duration-200

            hover:text-[#ffb800]

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#ffb800]
          "
        >
          <span className="min-w-0">
            {title}
          </span>

          <ChevronDown
            size={21}
            strokeWidth={1.8}
            aria-hidden="true"
            className={`
              shrink-0
              text-[#ffb800]

              transition-transform
              duration-300

              motion-reduce:transition-none

              ${isOpen ? "rotate-180" : ""}
            `}
          />
        </button>
      </h3>

      {/* DESKTOP HEADING */}

      <div className="hidden lg:block">
        <FooterHeading>
          {title}
        </FooterHeading>
      </div>

      {/* SHARED NAVIGATION CONTENT */}

      <div
        id={contentId}
        className={`
          min-w-0

          ${isOpen ? "block pb-4" : "hidden"}

          lg:block
          lg:pb-0
        `}
      >
        {children}
      </div>
    </div>
  );
}

/* ==========================================================
   APP STORE BADGE
   ========================================================== */

interface StoreBadgeProps {
  store: "apple" | "google";
  href: string | null;
}

function StoreBadge({
  store,
  href,
}: StoreBadgeProps) {
  const isApple = store === "apple";

  const storeName = isApple
    ? "App Store"
    : "Google Play";

  const badgeClass = `
    flex
    min-h-13
    w-full
    min-w-0
    flex-1
    items-center
    justify-center
    gap-2.5
    rounded-lg

    border
    border-[#e8a400]/70

    bg-black/50
    px-3
    py-2

    text-white

    transition-colors
    duration-200

    lg:min-h-12
    lg:px-2
    lg:py-1.5
  `;

  const content = (
    <>
      {isApple ? (
        <Apple
          size={25}
          fill="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
          className="shrink-0"
        />
      ) : (
        <svg
          aria-hidden="true"
          width="24"
          height="26"
          viewBox="0 0 32 36"
          fill="none"
          className="shrink-0"
        >
          <path
            d="M3 2L19 18L3 34C2.5 33.5 2 32.7 2 31.5V4.5C2 3.4 2.4 2.6 3 2Z"
            fill="#34A853"
          />

          <path
            d="M3 2L22 12L19 18L3 2Z"
            fill="#4285F4"
          />

          <path
            d="M19 18L22 12L29 16C31 17.2 31 18.8 29 20L22 24L19 18Z"
            fill="#FBBC04"
          />

          <path
            d="M3 34L22 24L19 18L3 34Z"
            fill="#EA4335"
          />
        </svg>
      )}

      <span className="min-w-0 text-left leading-tight">
        <span
          className="
            block
            text-[11px]
            font-medium
            text-white/75

            lg:text-[10px]
          "
        >
          {href
            ? isApple
              ? "Download on the"
              : "GET IT ON"
            : "Coming soon"}
        </span>

        <span
          className="
            block
            text-[14px]
            font-semibold

            lg:text-sm
          "
        >
          {storeName}
        </span>
      </span>
    </>
  );

  /* APP NOT AVAILABLE YET */

  if (!href) {
    return (
      <div
        className={`
          ${badgeClass}
          cursor-default
          opacity-80
        `}
      >
        {content}
      </div>
    );
  }

  /* OFFICIAL DOWNLOAD LINK */

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Download VizhaTickets on ${storeName}`}
      className={`
        ${badgeClass}

        touch-manipulation

        hover:border-[#ffb800]
        hover:bg-[#211708]

        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#ffb800]
      `}
    >
      {content}
    </a>
  );
}

/* ==========================================================
   MAIN FOOTER COMPONENT
   ========================================================== */

export default function Footer() {
  const reducedMotion =
    useReducedMotion() === true;

  const appComingSoon =
    !APP_STORE_URL && !GOOGLE_PLAY_URL;

  return (
    <motion.footer
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: 15,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.03,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
      }}
      className="
        relative
        isolate
        w-full
        min-w-0
        max-w-full
        overflow-hidden

        bg-[#080705]
        text-white
      "
    >
      <style>{CONTACT_ANIMATION_CSS}</style>

      {/* ====================================================
          FESTIVAL BACKGROUND
          ==================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          -z-20

          bg-cover
          bg-center
        "
        style={{
          backgroundImage:
            "url('/images/footer/footer-festival-bg.png')",

          backgroundPosition: "center 65%",
        }}
      />

      {/* DARK BACKGROUND OVERLAY */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          -z-10

          bg-linear-to-b
          from-[#080705]/95
          via-[#080705]/90
          to-[#080705]/75

          lg:via-[#080705]/85
          lg:to-[#080705]/55
        "
      />

      {/* ====================================================
          MAIN FOOTER CONTENT
          ==================================================== */}

      <div
        className="
          relative
          mx-auto
          w-full
          min-w-0
          max-w-[1800px]

          px-4
          pb-14
          pt-8

          sm:px-8
          sm:pb-16
          sm:pt-10

          lg:px-12
          lg:pb-24
          lg:pt-11
        "
      >
        <div
          className="
            grid
            min-w-0
            grid-cols-1
            gap-0

            lg:grid-cols-[1.45fr_0.8fr_0.8fr_0.75fr_1.5fr]
            lg:gap-5

            xl:gap-6
          "
        >
          {/* ==================================================
              BRAND AND CONTACT
              ================================================== */}

          <div
            className="
              min-w-0
              border-b
              border-white/15
              pb-6

              lg:border-b-0
              lg:pb-0
              lg:pr-4
            "
          >
            {/* BRAND LOGO */}

            <Link
              to="/"
              aria-label="VizhaTickets home"
              className="
                inline-flex
                min-h-11
                max-w-full
                items-center
                rounded-md

                transition-transform
                duration-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#ffb800]

                motion-safe:lg:hover:scale-[1.02]
              "
            >
              <img
                src="/images/branding/vizha-logo.png"
                alt="VizhaTickets"
                width={260}
                height={82}
                loading="lazy"
                decoding="async"
                className="
                  h-13
                  w-auto
                  max-w-full
                  object-contain

                  sm:h-15
                  lg:h-16
                "
              />
            </Link>

            {/* BRAND DESCRIPTION */}

            <p
              className="
                mt-3
                max-w-97.5

                text-[15px]
                leading-[1.75]
                text-white/85

                lg:text-sm
                lg:leading-6
              "
            >
              Discover amazing events around you.
              Find, explore and book tickets for
              unforgettable experiences worldwide.
            </p>

            {/* ================================================
                CONTACT DETAILS
                ================================================ */}

            <div
              className="
                mt-4
                space-y-1

                lg:mt-3
                lg:space-y-2
              "
            >
              {/* EMAIL */}

              <a
                href="mailto:hello@vizhatickets.com"
                className={CONTACT_LINK_CLASS}
              >
                <span className={CONTACT_ICON_CLASS}>
                  <Mail
                    className="vizha-contact-mail"
                    size={17}
                    aria-hidden="true"
                  />
                </span>

                <span className="vizha-footer-contact-label min-w-0 wrap-break-word">
                  hello@vizhatickets.com
                </span>
              </a>

              {/* CONTACT SUPPORT */}

              <a
                href="mailto:hello@vizhatickets.com?subject=VizhaTickets%20Support"
                className={CONTACT_LINK_CLASS}
              >
                <span className={CONTACT_ICON_CLASS}>
                  <Phone
                    className="vizha-contact-phone"
                    size={17}
                    aria-hidden="true"
                  />
                </span>

                <span className="vizha-footer-contact-label min-w-0">
                  Contact Support
                </span>
              </a>

              {/* LOCATION */}
              <div className={CONTACT_LINK_CLASS}>
                <span className={CONTACT_ICON_CLASS}>
                  <MapPin
                    className="vizha-contact-pin"
                    size={17}
                    aria-hidden="true"
                  />
                </span>
                <span className="vizha-footer-contact-label min-w-0">
                  Worldwide
                </span>
              </div>
            </div>

            {/* ================================================
                SOCIAL MEDIA LINKS
                ================================================ */}

            <div
              className="
                mt-4
                flex
                flex-wrap
                items-center
                gap-3

                lg:gap-2.5
              "
            >
              {socialLinks.map(
                ({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-full

                      border
                      border-[#c98b00]

                      text-white

                      touch-manipulation
                      transition-all
                      duration-300

                      hover:bg-[#ffb800]
                      hover:text-black

                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#ffb800]
                      focus-visible:ring-offset-2
                      focus-visible:ring-offset-[#080705]

                      lg:h-10
                      lg:w-10

                      motion-safe:lg:hover:-translate-y-1
                      motion-reduce:transition-none
                    "
                  >
                    <Icon
                      size={19}
                      strokeWidth={1.8}
                    />
                  </a>
                )
              )}
            </div>
          </div>

          {/* ==================================================
              EXPLORE
              ================================================== */}

          <FooterSection title="Explore">
            <nav aria-label="Explore VizhaTickets">
              <ul
                className="
                  m-0
                  list-none
                  space-y-0
                  p-0

                  lg:space-y-3
                "
              >
                {exploreLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      to={link.to}
                      className="w-full lg:w-auto"
                    >
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterSection>

          {/* ==================================================
              SUPPORT
              ================================================== */}

          <FooterSection title="Support">
            <nav aria-label="Customer support">
              <ul
                className="
                  m-0
                  list-none
                  space-y-0
                  p-0

                  lg:space-y-3
                "
              >
                {supportLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      to={link.to}
                      className="w-full lg:w-auto"
                    >
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterSection>

          {/* ==================================================
              FOR ORGANIZERS
              ================================================== */}

          <FooterSection title="For Organizers">
            {/* ORGANIZER DESCRIPTION */}

            <p
              className="
                mb-2
                max-w-100

                text-[15px]
                leading-[1.7]
                text-white/75

                lg:mb-4
                lg:max-w-52.5
                lg:text-[12px]
                lg:text-white/65
              "
            >
              Planning an event? Submit your
              proposal and connect with our team.
            </p>

            {/* ORGANIZER NAVIGATION */}

            <nav aria-label="Organizer links">
              <ul
                className="
                  m-0
                  list-none
                  space-y-0
                  p-0

                  lg:space-y-3
                "
              >
                {organizerLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      to={link.to}
                      className="w-full lg:w-auto"
                    >
                      <span
                        className="
                          inline-flex
                          min-w-0
                          items-center
                          gap-2
                        "
                      >
                        <Send
                          size={17}
                          strokeWidth={1.9}
                          className="
                            shrink-0
                            text-[#ffb800]

                            lg:h-3.75
                            lg:w-3.75
                          "
                          aria-hidden="true"
                        />

                        <span>
                          {link.label}
                        </span>

                        <ArrowRight
                          size={16}
                          strokeWidth={1.8}
                          className="
                            shrink-0
                            text-[#ffb800]

                            lg:h-3.5
                            lg:w-3.5
                          "
                          aria-hidden="true"
                        />
                      </span>
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterSection>

          {/* ==================================================
              APP PROMOTION
              ================================================== */}

          <div
            className="
              mt-6
              h-fit
              w-full
              min-w-0
              rounded-2xl

              border
              border-[#a86a00]

              bg-[#100d08]/80
              p-4

              shadow-[0_0_25px_rgba(255,153,0,0.04)]
              backdrop-blur-sm

              sm:p-5

              lg:mt-0
              lg:p-4

              xl:p-5
            "
          >
            {/* APP PROMOTION LABEL */}

            <div
              className="
                flex
                min-w-0
                flex-wrap
                items-center
                gap-2
              "
            >
              <Smartphone
                size={17}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                  shrink-0
                  text-[#ffb000]

                  lg:hidden
                "
              />

              <p
                className="
                  text-[12px]
                  font-extrabold
                  uppercase
                  leading-relaxed
                  tracking-wide
                  text-[#ffb000]

                  lg:text-[11px]
                  xl:text-xs
                "
              >
                Get the VizhaTickets App
              </p>
            </div>

            {/* APP PROMOTION HEADING */}

            <h3
              className="
                mt-2.5
                max-w-85

                text-[24px]
                font-extrabold
                leading-[1.2]
                tracking-tight
                text-white

                sm:text-[26px]

                lg:text-[23px]
                lg:leading-[1.12]

                xl:text-[26px]
              "
            >
              Events Everywhere

              <br />

              In Your Hands
            </h3>

            {/* APP AVAILABILITY NOTICE */}

            {appComingSoon && (
              <div
                className="
                  mt-3
                  inline-flex
                  min-w-0
                  items-center
                  gap-2
                  rounded-full

                  border
                  border-[#ffb800]/25

                  bg-[#ffb800]/10
                  px-3
                  py-1.5

                  text-[13px]
                  font-semibold
                  text-[#ffca65]

                  lg:text-[12px]
                "
              >
                <span
                  aria-hidden="true"
                  className="
                    h-2
                    w-2
                    shrink-0
                    rounded-full
                    bg-[#ffb800]
                  "
                />

                App Coming Soon
              </div>
            )}

            {/* APP STORE BADGES */}

            <div
              className="
                mt-4
                grid
                min-w-0
                grid-cols-1
                gap-2.5

                min-[375px]:grid-cols-2

                lg:grid-cols-1
                lg:gap-2

                xl:grid-cols-2
              "
            >
              <StoreBadge
                store="apple"
                href={APP_STORE_URL}
              />

              <StoreBadge
                store="google"
                href={GOOGLE_PLAY_URL}
              />
            </div>

            {/* DISCOVER LINK */}

            <Link
              to="/about"
              className="
                mt-2
                inline-flex
                min-h-11
                min-w-0
                items-center
                gap-1.5
                rounded-sm

                text-[14px]
                font-medium
                text-white/75

                touch-manipulation
                transition-colors
                duration-200

                hover:text-[#ffb800]

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#ffb800]

                lg:mt-3
                lg:min-h-0
                lg:text-xs
              "
            >
              Discover VizhaTickets

              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="
                  shrink-0

                  lg:h-3.25
                  lg:w-3.25
                "
              />
            </Link>
          </div>
        </div>
      </div>

      {/* ====================================================
          DECORATIVE GOLDEN WAVES
          ==================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-0
          bottom-25
          -z-10
          h-20
          overflow-hidden

          sm:bottom-14
          sm:h-28

          lg:h-32
        "
      >
        <svg
          viewBox="0 0 1600 180"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {/* GOLDEN FILL */}

          <path
            d="M0 65 C180 135 290 150 450 120 S700 165 880 120 S1130 145 1290 95 S1480 45 1600 85 V180 H0 Z"
            fill="#ff8a00"
            fillOpacity="0.12"
          />

          {/* ORANGE WAVE */}

          <path
            d="M0 65 C180 135 290 150 450 120 S700 165 880 120 S1130 145 1290 95 S1480 45 1600 85"
            stroke="#ff8a00"
            strokeWidth="3"
          />

          {/* SECOND WAVE */}

          <path
            d="M0 105 C180 155 340 168 510 143 S750 180 930 145 S1200 165 1360 120 S1500 90 1600 110"
            stroke="#e6a100"
            strokeWidth="2"
            strokeOpacity="0.8"
          />

          {/* THIRD WAVE */}

          <path
            d="M0 125 C180 170 340 180 510 160 S750 190 930 165 S1200 180 1360 140 S1500 115 1600 130"
            stroke="#ffbd18"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
        </svg>
      </div>

      {/* ====================================================
          COPYRIGHT BAR
          ==================================================== */}

      <div
        className="
          relative
          border-t
          border-[#b47a13]/50
          bg-[#080705]/90
        "
      >
        <div
          className="
            mx-auto
            flex
            min-h-14
            w-full
            min-w-0
            max-w-[1800px]
            flex-col
            items-center
            justify-center
            gap-1

            px-4
            py-4

            text-center

            sm:flex-row
            sm:justify-between
            sm:gap-4
            sm:px-8
            sm:py-3
            sm:text-left

            lg:px-12
          "
        >
          {/* COPYRIGHT */}

          <p
            className="
              min-w-0
              text-[14px]
              leading-relaxed
              text-white/85

              lg:text-sm
            "
          >
            © {new Date().getFullYear()} VizhaTickets.
            All rights reserved.
          </p>

          {/* LEGAL NAVIGATION */}

          <nav
            aria-label="Legal links"
            className="
              flex
              min-w-0
              flex-wrap
              items-center
              justify-center
              gap-x-3
              gap-y-0

              sm:justify-end
              sm:gap-x-4
            "
          >
            <FooterLink
              to="/terms"
              className="text-[14px] lg:text-sm"
            >
              Terms &amp; Conditions
            </FooterLink>

            <span
              aria-hidden="true"
              className="text-white/30"
            >
              |
            </span>

            <FooterLink
              to="/privacy"
              className="text-[14px] lg:text-sm"
            >
              Privacy Policy
            </FooterLink>
          </nav>
        </div>
      </div>
    </motion.footer>
  );
}
