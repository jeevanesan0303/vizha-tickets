"use client";

import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { Event } from "@/types";

/* ==========================================================
   VIZHATICKETS — EVENT CARD

   MOBILE RESPONSIVE UPGRADE

   - Improved mobile typography
   - Responsive card width
   - Minimum 44px booking button
   - Improved price readability
   - Responsive narrow-screen layout
   - Original desktop styling preserved
   - Existing event routing preserved
   ========================================================== */

interface EventCardProps {
  event: Event;
  priority?: boolean;
  loading?: "eager" | "lazy";
  compactOnMobile?: boolean;
}

export default function EventCard({
  event,
  priority = false,
  loading,
  compactOnMobile = false,
}: EventCardProps) {
  const eventUrl = `/events/${event.slug}`;

  const dateParts = event.date.trim().split(/\s+/);

  const eventDay = dateParts[0] ?? "";
  const eventMonth = dateParts[1] ?? "";

  const formattedPrice = new Intl.NumberFormat("en-LK", {
    maximumFractionDigits: 0,
  }).format(event.price);

  return (
    <article
      data-compact-mobile={compactOnMobile ? "true" : undefined}
      className="
        vizha-event-card

        group
        relative

        flex
        h-full
        w-full
        min-w-0
        flex-col

        overflow-hidden

        rounded-2xl
        border
        border-[#EEE4D9]

        bg-white

        shadow-[0_5px_22px_rgba(82,52,18,0.055)]

        transition-[transform,box-shadow,border-color]
        duration-300
        ease-out

        sm:rounded-[20px]

        lg:hover:-translate-y-1.25
        lg:hover:border-[#E8C9A3]
        lg:hover:shadow-[0_18px_42px_rgba(94,57,17,0.13)]

        motion-reduce:transform-none
        motion-reduce:transition-none
      "
    >
      {/* ====================================================
          EVENT IMAGE
          ==================================================== */}

      <div
        className="
          relative vizha-card-image

          aspect-[1.6/1]
          w-full

          shrink-0

          overflow-hidden

          bg-[#F5F0EA]

          sm:aspect-[1.72/1]
        "
      >
        <Link
          to={eventUrl}
          aria-label={`View details for ${event.title}`}
          className="
            absolute
            inset-0
            z-0

            block

            focus-visible:outline-2
            focus-visible:-outline-offset-4
            focus-visible:outline-[#C9790B]
          "
        >
          <img
            src={event.image}
            alt={event.title}
            loading={priority ? "eager" : loading ?? "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="
              absolute inset-0 h-full w-full object-cover
              object-center

              transition-transform
              duration-700
              ease-out

              lg:group-hover:scale-[1.055]

              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          />

          {/* SUBTLE IMAGE DEPTH */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none

              absolute
              inset-0

              bg-linear-to-t
              from-black/15
              via-transparent
              to-black/4

              transition-opacity
              duration-300

              group-hover:opacity-70
            "
          />
        </Link>

        {/* ==================================================
            DATE BADGE
            ================================================== */}

        <div
          className="
            pointer-events-none vizha-card-date

            absolute
            left-3
            top-3
            z-10

            flex
            h-14
            w-13

            flex-col
            items-center
            justify-center

            rounded-xl
            border
            border-white/80

            bg-white/95

            shadow-[0_5px_16px_rgba(0,0,0,0.12)]

            backdrop-blur-md

            lg:h-13.25
            lg:w-12.25
            lg:rounded-[13px]
          "
        >
          <span
            className="
              text-[21px]

              font-extrabold
              leading-none
              tracking-[-0.04em]

              text-[#24201D]

              lg:text-[19px]
            "
          >
            {eventDay}
          </span>

          <span
            className="
              mt-1

              text-[12px]
              font-extrabold

              uppercase
              tracking-[0.06em]

              text-[#A85F08]

              lg:mt-1.25
              lg:text-[10px]
              lg:tracking-[0.08em]
            "
          >
            {eventMonth}
          </span>
        </div>
      </div>

      {/* ====================================================
          EVENT CONTENT
          ==================================================== */}

      <div
        className="
          flex vizha-card-content
          min-w-0
          flex-1
          flex-col

          p-4

          sm:px-4.5
          sm:pb-4.5

          lg:px-4.25
          lg:pb-4.25
          lg:pt-4
        "
      >
        {/* EVENT TITLE */}

        <Link
          to={eventUrl}
          className="
            group/title

            block

            min-w-0

            rounded-sm

            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[#C9790B]
          "
        >
          <h3
            className="
              line-clamp-2 vizha-card-title

              min-h-12.5

              text-[18px]

              font-bold
              leading-[1.4]
              tracking-[-0.015em]

              text-[#24211E]

              wrap-break-word

              transition-colors
              duration-200

              group-hover/title:text-[#B76B09]

              lg:min-h-10.5
              lg:text-[15.5px]
            "
          >
            {event.title}
          </h3>
        </Link>

        {/* EVENT LOCATION */}

        <div
          className="
            mt-2 vizha-card-location

            flex
            min-w-0
            items-start

            gap-2

            text-[14px]
            leading-normal

            text-[#716960]

            lg:mt-1.75
            lg:items-center
            lg:gap-1.5
            lg:text-[12px]
            lg:leading-5
            lg:text-[#827B74]
          "
        >
          <MapPin
            size={16}
            strokeWidth={1.9}
            aria-hidden="true"
            className="
              mt-0.5
              shrink-0

              text-[#C9790B]

              lg:mt-0
              lg:h-3.5
              lg:w-3.5
            "
          />

          <span
            title={event.location}
            className="
              line-clamp-2

              min-w-0

              wrap-break-word

              lg:line-clamp-1
            "
          >
            {event.location}
          </span>
        </div>

        {/* FLEXIBLE SPACER */}

        <div
          className="
            min-h-5 vizha-card-spacer
            flex-1

            lg:min-h-4.5
          "
        />

        {/* DIVIDER */}

        <div
          aria-hidden="true"
          className="
            mb-4 vizha-card-divider

            h-px
            w-full

            bg-[#F2EBE3]

            lg:mb-3.75
          "
        />

        {/* ==================================================
            PRICE + BOOKING BUTTON

            Narrow mobile cards:
            Price and button stack automatically.

            Larger cards:
            Price and button appear side by side.
            ================================================== */}

        <div
          className="
            flex vizha-card-actions
            flex-wrap
            items-end
            justify-between

            gap-x-3
            gap-y-3

            lg:flex-nowrap
            lg:gap-2
          "
        >
          {/* STARTING PRICE */}

          <div
            className="
              min-w-0 vizha-card-price
              flex-[1_1_105px]

              lg:flex-1
            "
          >
            <p
              className="
                mb-1.5

                text-[14px]

                font-medium
                leading-[1.4]

                text-[#716960]

                lg:mb-0.75
                lg:text-[10px]
                lg:leading-none
                lg:tracking-[0.01em]
                lg:text-[#999087]
              "
            >
              Starting from
            </p>

            <p
              className="
                text-[20px]

                font-extrabold
                leading-tight
                tracking-tight

                text-[#A85F08]

                wrap-break-word

                lg:whitespace-nowrap
                lg:text-[17px]
                lg:text-[#C9790B]
              "
            >
              <span
                className="
                  mr-1

                  text-[13px]
                  font-bold

                  lg:mr-0.75
                  lg:text-[11px]
                "
              >
                {event.currency}
              </span>

              {formattedPrice}
            </p>
          </div>

          {/* BOOK NOW BUTTON */}

          <Link
            to={eventUrl}
            aria-label={`Book tickets for ${event.title}`}
            className="
              group/book vizha-card-book

              inline-flex

              min-h-11
              min-w-0
              flex-[1_1_112px]

              items-center
              justify-center

              gap-1.5

              whitespace-nowrap

              rounded-[10px]

              bg-linear-to-r
              from-[#AC6005]
              to-[#C87508]

              px-3.5
              py-3

              text-[14px]
              font-bold

              text-white

              shadow-[0_4px_12px_rgba(209,122,11,0.17)]

              transition-all
              duration-300

              hover:from-[#9D5504]
              hover:to-[#B96A05]

              hover:shadow-[0_7px_18px_rgba(209,122,11,0.28)]

              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#C9790B]

              active:scale-[0.97]

              touch-manipulation

              lg:flex-none
              lg:shrink-0
              lg:from-[#D4810C]
              lg:to-[#F18B00]
              lg:px-3.75
              lg:py-2.25
              lg:text-[11.5px]

              lg:hover:from-[#BD6D05]
              lg:hover:to-[#DB7900]

              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          >
            <span>Book Now</span>

            <ArrowUpRight
              size={17}
              strokeWidth={2}
              aria-hidden="true"
              className="
                shrink-0

                transition-transform
                duration-300

                group-hover/book:translate-x-0.5
                group-hover/book:-translate-y-0.5

                lg:h-3.75
                lg:w-3.75

                motion-reduce:transform-none
              "
            />
          </Link>
        </div>
      </div>
      {compactOnMobile && <style>{`
        @media (max-width: 767px) {
          .vizha-event-card[data-compact-mobile="true"] { border-radius: 12px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-image { aspect-ratio: 1.4 / 1; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-date { top: 8px; left: 8px; width: 38px; height: 42px; border-radius: 9px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-date span:first-child { font-size: 16px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-date span:last-child { font-size: 10px; margin-top: 3px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-content { padding: 10px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-title { font-size: 14px; line-height: 1.4; min-height: 2.8em; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-location { font-size: 12px; color: #514940; gap: 4px; margin-top: 6px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-location svg { width: 13px; height: 13px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-spacer { min-height: 10px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-divider { margin-bottom: 8px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-actions { flex-direction: column; align-items: stretch; gap: 8px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-price { flex: none; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-price p:first-child { font-size: 12px; margin-bottom: 3px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-price p:last-child { font-size: 17px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-book { flex: none; width: 100%; min-height: 44px; padding: 8px 4px; font-size: 12px; color: white; gap: 4px; }
          .vizha-event-card[data-compact-mobile="true"] .vizha-card-book svg { width: 14px; height: 14px; }
        }
      `}</style>}
    </article>
  );
}