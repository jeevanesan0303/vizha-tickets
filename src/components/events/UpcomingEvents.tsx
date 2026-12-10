
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CalendarSearch,
  Globe2,
  MapPin,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import {
  usePublicEvents,
  type EventDetails,
} from "@/data/events";

import {
  useLocationSelection,
} from "@/contexts/LocationContext";

import EventCard from "./EventCard";

/* ==========================================================
   VIZHATICKETS — UPCOMING EVENTS

   - Automatic right-to-left scrolling
   - Infinite carousel loop
   - No play / pause button
   - Automatic resume after interaction
   - Mobile: 85% card width
   - Tablet: two cards
   - Desktop: four cards
   - Existing event catalogue preserved
   - Existing location filtering preserved
   - Reduced motion support
========================================================== */

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

const AUTOPLAY_DELAY = 4000;

interface EventCarouselProps {
  eventList: EventDetails[];
  reducedMotion: boolean;
}

/* ==========================================================
   EVENT CAROUSEL
========================================================== */

function EventCarousel({
  eventList,
  reducedMotion,
}: EventCarouselProps) {
  const eventCount = eventList.length;

  /* REPEATED SLIDES FOR INFINITE LOOP */

  const carouselEvents = useMemo<EventDetails[]>(() => {
    if (eventCount <= 1) {
      return eventList;
    }

    const repetitions = Math.max(
      3,
      Math.ceil(12 / eventCount)
    );

    return Array.from(
      { length: repetitions },
      () => eventList
    ).flat();
  }, [eventList, eventCount]);

  /* ========================================================
     AUTOMATIC CAROUSEL SCROLLING

     Autoplay resumes after mouse hover,
     touch interaction and focus leave.
  ======================================================== */

  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: AUTOPLAY_DELAY,
        stopOnMouseEnter: true,
        stopOnInteraction: false,
        stopOnFocusIn: true,
        stopOnLastSnap: false,
        playOnInit: !reducedMotion,
        jump: false,
      }),
    [reducedMotion]
  );

  /* EMBLA CAROUSEL */

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: eventCount > 1,
      align: "start",
      direction: "ltr",
      slidesToScroll: 1,
      containScroll: false,
      dragFree: false,
      duration: 26,
      watchDrag: eventCount > 1,
    },
    eventCount > 1 && !reducedMotion
      ? [autoplayPlugin]
      : []
  );

  /* CAROUSEL STATE */

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [canScrollPrev, setCanScrollPrev] =
    useState(false);

  const [canScrollNext, setCanScrollNext] =
    useState(false);

  /* RESET AUTOPLAY TIMER AFTER MANUAL NAVIGATION */

  const resetAutoplayTimer = useCallback(() => {
    if (
      reducedMotion ||
      eventCount <= 1 ||
      !emblaApi
    ) {
      return;
    }

    autoplayPlugin.reset();
  }, [
    autoplayPlugin,
    emblaApi,
    eventCount,
    reducedMotion,
  ]);

  /* PREVIOUS EVENT */

  const scrollPrev = useCallback(() => {
    if (!emblaApi) return;

    emblaApi.scrollPrev(reducedMotion);

    resetAutoplayTimer();
  }, [
    emblaApi,
    reducedMotion,
    resetAutoplayTimer,
  ]);

  /* NEXT EVENT */

  const scrollNext = useCallback(() => {
    if (!emblaApi) return;

    emblaApi.scrollNext(reducedMotion);

    resetAutoplayTimer();
  }, [
    emblaApi,
    reducedMotion,
    resetAutoplayTimer,
  ]);

  /* ========================================================
     PAGINATION

     Each dot represents a unique event.
     Repeated slides do not create additional dots.
  ======================================================== */

  const scrollTo = useCallback(
    (targetIndex: number) => {
      if (!emblaApi || eventCount <= 0) {
        return;
      }

      const currentIndex =
        emblaApi.selectedScrollSnap();

      const snapCount =
        emblaApi.scrollSnapList().length;

      if (!snapCount) return;

      const candidates: number[] = [];

      for (
        let index = targetIndex;
        index < snapCount;
        index += eventCount
      ) {
        candidates.push(index);
      }

      if (!candidates.length) return;

      const distance = (
        candidate: number
      ): number => {
        const direct = Math.abs(
          candidate - currentIndex
        );

        return Math.min(
          direct,
          snapCount - direct
        );
      };

      const closest = candidates.reduce(
        (best, candidate) =>
          distance(candidate) < distance(best)
            ? candidate
            : best
      );

      emblaApi.scrollTo(
        closest,
        reducedMotion
      );

      resetAutoplayTimer();
    },
    [
      emblaApi,
      eventCount,
      reducedMotion,
      resetAutoplayTimer,
    ]
  );

  /* ========================================================
     EMBLA SELECTION SYNCHRONIZATION
  ======================================================== */

  useEffect(() => {
    if (!emblaApi) return;

    const updateSelection = () => {
      const index =
        emblaApi.selectedScrollSnap();

      setSelectedIndex(
        eventCount > 0
          ? index % eventCount
          : 0
      );

      setCanScrollPrev(
        emblaApi.canScrollPrev()
      );

      setCanScrollNext(
        emblaApi.canScrollNext()
      );
    };

    updateSelection();

    emblaApi.on("select", updateSelection);
    emblaApi.on("reInit", updateSelection);

    return () => {
      emblaApi.off("select", updateSelection);
      emblaApi.off("reInit", updateSelection);
    };
  }, [emblaApi, eventCount]);

  /* ========================================================
     SINGLE EVENT

     No carousel controls are necessary.
     The single event uses the full mobile width.
  ======================================================== */

  if (eventCount === 1) {
    return (
      <div
        className="
          grid w-full min-w-0 grid-cols-1
          gap-5
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        <div className="min-w-0">
          <EventCard
            event={eventList[0]}
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  /* NAVIGATION BUTTON STYLING */

  const navigationButtonClass = `
    inline-flex h-11 w-11 shrink-0
    items-center justify-center
    rounded-full
    border border-[#eedbc2]
    bg-white text-[#a85f08]
    transition-all duration-200
    hover:border-[#e9aa55]
    hover:bg-[#fff2dd]
    disabled:cursor-not-allowed
    disabled:opacity-40
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-[#c9790b]
    touch-manipulation
    motion-reduce:transition-none
  `;

  /* ========================================================
     CAROUSEL RENDER
  ======================================================== */

  return (
    <div
      className="
        vizha-upcoming-carousel
        w-full min-w-0 max-w-full
      "
    >
      {/* CAROUSEL VIEWPORT */}

      <div
        ref={emblaRef}
        role="region"
        aria-label="Upcoming events carousel"
        aria-roledescription="carousel"
        className="
          w-full min-w-0 max-w-full
          overflow-hidden
        "
      >
        {/* CAROUSEL TRACK */}

        <div
          className="
            flex items-stretch gap-3
            touch-pan-y touch-pinch-zoom
            sm:gap-5
            lg:gap-4
            xl:gap-6
          "
          style={{
            touchAction: "pan-y pinch-zoom",
          }}
        >
          {carouselEvents.map((event, index) => (
            <div
              key={`${event.id}-${index}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`Event ${
                (index % eventCount) + 1
              } of ${eventCount}`}
              className="
                vizha-upcoming-slide
                min-w-0 shrink-0 grow-0
                basis-[85%] self-stretch
                sm:basis-[calc(50%-10px)]
                lg:basis-[calc(25%-12px)]
                xl:basis-[calc(25%-18px)]
              "
            >
              <div
                className="
                  h-full w-full min-w-0
                  pb-2 pt-1
                "
              >
                <EventCard
                  event={event}
                  loading="lazy"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ====================================================
          CAROUSEL CONTROLS

          Previous | Current Position | Next

          Play / Pause button removed.
      ==================================================== */}

      <div
        className="
          mt-5 flex min-w-0 flex-wrap
          items-center justify-center gap-3
          sm:mt-7 sm:gap-4
        "
      >
        {/* PREVIOUS BUTTON */}

        <button
          type="button"
          onClick={scrollPrev}
          disabled={!canScrollPrev}
          aria-label="Previous event"
          title="Previous event"
          className={navigationButtonClass}
        >
          <ArrowLeft
            size={19}
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>

        {/* CURRENT EVENT POSITION */}

        <div
          className="
            flex min-h-11
            items-center justify-center gap-1.5
            text-[14px] font-medium
            text-[#716960]
          "
          aria-label={`Event ${
            selectedIndex + 1
          } of ${eventCount}`}
        >
          <span
            className="
              font-bold tabular-nums
              text-[#A85F08]
            "
          >
            {selectedIndex + 1}
          </span>

          <span aria-hidden="true">/</span>

          <span className="tabular-nums">
            {eventCount}
          </span>
        </div>

        {/* NEXT BUTTON */}

        <button
          type="button"
          onClick={scrollNext}
          disabled={!canScrollNext}
          aria-label="Next event"
          title="Next event"
          className={navigationButtonClass}
        >
          <ArrowRight
            size={19}
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* ====================================================
          PAGINATION DOTS

          Each dot has a 44px touch target.
          Large catalogues use the position counter.
      ==================================================== */}

      {eventCount <= 7 && (
        <div
          className="
            mx-auto mt-1 flex max-w-full
            flex-wrap items-center justify-center
          "
          aria-label="Choose upcoming event"
        >
          {eventList.map((event, index) => (
            <button
              key={`${event.id}-indicator`}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`Go to ${event.title}`}
              aria-current={
                selectedIndex === index
                  ? "true"
                  : undefined
              }
              className="
                inline-flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-full bg-transparent
                touch-manipulation
                focus-visible:outline-2
                focus-visible:outline-[#c9790b]
              "
            >
              <span
                aria-hidden="true"
                className={`
                  block h-2 rounded-full
                  transition-all duration-300
                  motion-reduce:transition-none

                  ${
                    selectedIndex === index
                      ? "w-6 bg-[#c9790b]"
                      : "w-2 bg-[#d8cbb9]"
                  }
                `}
              />
            </button>
          ))}
        </div>
      )}

      {/* MOBILE SWIPE INSTRUCTION */}

      <p
        className="
          mt-1 text-center
          text-[13px] leading-relaxed
          text-[#807265]
          sm:hidden
        "
      >
        Swipe to explore more events
      </p>
    </div>
  );
}

/* ==========================================================
   MAIN UPCOMING EVENTS COMPONENT
========================================================== */

export default function UpcomingEvents() {
  const prefersReducedMotion =
    useReducedMotion();

  const shouldReduceMotion =
    prefersReducedMotion === true;

  /* SHARED PUBLISHED EVENTS */

  const publishedEvents = usePublicEvents();

  /* GLOBAL LOCATION */

  const {
    location,
    matchesLocation,
    resetLocation,
  } = useLocationSelection();

  /* FILTER PUBLISHED EVENTS */

  const upcomingEvents = useMemo(() => {
    return publishedEvents.filter(
      (event) =>
        matchesLocation(
          event.location,
          event.venue
        )
    );
  }, [
    publishedEvents,
    location,
    matchesLocation,
  ]);

  const eventCount = upcomingEvents.length;

  const isWorldwide =
    location.trim().toLowerCase() ===
    "worldwide";

  /* FRIENDLY LOCATION LABEL */

  const displayLocation = useMemo(() => {
    if (isWorldwide) {
      return "Worldwide";
    }

    return (
      location.split(",")[0]?.trim() ||
      location
    );
  }, [location, isWorldwide]);

  /* ========================================================
     CAROUSEL RESET KEY

     Resets the carousel when location or published
     event information changes.
  ======================================================== */

  const carouselKey = useMemo(() => {
    return JSON.stringify({
      location,

      events: upcomingEvents.map(
        (event) => ({
          id: event.id,
          title: event.title,
          image: event.image,
          price: event.price,
          currency: event.currency,
          date: event.date,
          location: event.location,
          venue: event.venue,
          slug: event.slug,

          bookingEnabled:
            event.bookingEnabled,

          ticketTiers:
            event.ticketTiers?.map(
              (tier) => ({
                id: tier.id,
                price: tier.price,
                available: tier.available,
              })
            ),
        })
      ),
    });
  }, [location, upcomingEvents]);

  /* EVENTS PAGE LINK */

  const eventsPageUrl = useMemo(() => {
    if (isWorldwide) {
      return "/events";
    }

    const params = new URLSearchParams();

    params.set("loc", location);

    return `/events?${params.toString()}`;
  }, [isWorldwide, location]);

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      aria-labelledby="upcoming-events-heading"
      className="
        vizha-upcoming-events
        relative isolate
        w-full min-w-0 overflow-hidden
        bg-white py-10
        sm:py-14 lg:py-16
      "
    >
      <div
        className="
          vizha-container
          relative z-10 min-w-0
        "
      >
        {/* SECTION HEADING */}

        <div
          className="
            mb-6 flex min-w-0 flex-col
            items-start gap-4
            sm:mb-9 sm:flex-row sm:flex-wrap
            sm:items-end sm:justify-between
            sm:gap-5 lg:mb-10
          "
        >
          {/* LEFT SIDE */}

          <motion.div
            initial={
              shouldReduceMotion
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
              amount: 0.3,
            }}
            transition={{
              duration: shouldReduceMotion
                ? 0
                : 0.55,
              ease: EASE,
            }}
            className="
              w-full min-w-0
              sm:w-auto sm:flex-1
            "
          >
            {/* GOLD ACCENT */}

            <div
              aria-hidden="true"
              className="
                mb-3 h-0.75 w-9 rounded-full
                bg-linear-to-r
                from-[#d07808] to-[#ff9a16]
              "
            />

            {/* HEADING */}

            <h2
              id="upcoming-events-heading"
              className="
                vizha-heading
                text-[28px] font-bold
                leading-[1.2]
                tracking-[-0.035em]
                text-[#161616] text-balance
                sm:text-[34px]
                lg:text-[38px]
              "
            >
              Upcoming Events
            </h2>

            {/* DESCRIPTION */}

            <p
              className="
                mt-3 max-w-xl
                text-[16px] leading-[1.6]
                text-[#666666]
                lg:mt-2 lg:text-[14px]
                lg:leading-relaxed
                lg:text-[#777777]
              "
            >
              {isWorldwide
                ? "Discover unforgettable experiences, live performances and celebrations near you."
                : `Discover events and live experiences in ${location}.`}
            </p>

            {/* LOCATION INDICATOR */}

            {!isWorldwide && (
              <div
                className="
                  mt-3 inline-flex
                  min-h-11 max-w-full
                  items-center gap-2
                  rounded-full
                  border border-[#f0dfc6]
                  bg-[#fff7ea]
                  pl-3 pr-1
                  text-[#ac6a11]
                "
              >
                <MapPin
                  size={16}
                  aria-hidden="true"
                  className="shrink-0"
                />

                <span
                  className="
                    min-w-0 truncate
                    text-[14px] font-semibold
                    lg:text-[12px]
                  "
                  title={location}
                >
                  {location}
                </span>

                <button
                  type="button"
                  onClick={resetLocation}
                  aria-label="Clear location filter"
                  title="Clear location filter"
                  className="
                    ml-1 inline-flex
                    min-h-11 min-w-11 shrink-0
                    items-center justify-center
                    rounded-full px-3
                    text-[13px] font-bold
                    text-[#a96f1b]
                    transition
                    hover:bg-[#f5e5cd]
                    focus-visible:outline-2
                    focus-visible:outline-[#c9790b]
                    touch-manipulation
                  "
                >
                  Clear
                </button>
              </div>
            )}
          </motion.div>

          {/* VIEW ALL EVENTS */}

          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : {
                    opacity: 0,
                    x: 12,
                  }
            }
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: shouldReduceMotion
                ? 0
                : 0.5,
              delay: shouldReduceMotion
                ? 0
                : 0.1,
              ease: EASE,
            }}
            className="
              flex w-full min-w-0 items-center
              sm:w-auto sm:shrink-0
            "
          >
            <Link
              to={eventsPageUrl}
              aria-label="View all matching events"
              className="
                group inline-flex min-h-11 w-full
                items-center justify-center gap-2
                rounded-full
                border border-[#f2e2d0]
                bg-white px-5 py-3
                text-[14px] font-semibold
                text-[#a85f08]
                shadow-[0_3px_12px_rgba(171,101,20,0.04)]
                transition-all duration-300
                hover:border-[#eab772]
                hover:bg-[#fff8f0]
                hover:text-[#a85c00]
                hover:shadow-[0_5px_18px_rgba(171,101,20,0.10)]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#c9790b]
                touch-manipulation
                sm:w-auto sm:whitespace-nowrap
                lg:px-4 lg:py-2 lg:text-[13px]
                motion-reduce:transition-none
              "
            >
              View All Events

              <ArrowRight
                size={17}
                strokeWidth={1.9}
                aria-hidden="true"
                className="
                  shrink-0
                  transition-transform duration-300
                  group-hover:translate-x-1
                  motion-reduce:transform-none
                "
              />
            </Link>
          </motion.div>
        </div>

        {/* PUBLISHED EVENT RESULTS */}

        {eventCount > 0 ? (
          <EventCarousel
            key={carouselKey}
            eventList={upcomingEvents}
            reducedMotion={shouldReduceMotion}
          />
        ) : (
          /* EMPTY LOCATION STATE */

          <div
            className="
              flex min-h-72.5 w-full min-w-0
              flex-col items-center justify-center
              rounded-[20px]
              border border-dashed border-[#e9dccb]
              bg-[#fffcf8]
              px-4 py-10 text-center
              sm:min-h-80 sm:rounded-3xl
              sm:px-6 sm:py-12
            "
          >
            {/* EMPTY STATE ICON */}

            <div
              className="
                flex h-16.25 w-16.25
                items-center justify-center
                rounded-[20px]
                bg-[#fff0d9]
                text-[#c9790b]
              "
            >
              <CalendarSearch
                size={30}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </div>

            {/* EMPTY STATE HEADING */}

            <h3
              className="
                mt-5 font-serif
                text-[24px] font-bold
                leading-tight text-[#29221b]
                wrap-break-word
                sm:text-[26px]
              "
            >
              {isWorldwide
                ? "No Published Events Yet"
                : `No Events in ${displayLocation}`}
            </h3>

            {/* EMPTY STATE DESCRIPTION */}

            <p
              className="
                mt-3 max-w-122.5
                text-[15px] leading-[1.7]
                text-[#716960]
                lg:text-[13px] lg:leading-[1.9]
              "
            >
              {isWorldwide
                ? "There are currently no published events available. Check back for new experiences."
                : `There are currently no published events matching ${location}. Explore other locations or browse all available events.`}
            </p>

            {/* EMPTY STATE ACTIONS */}

            <div
              className="
                mt-6 flex w-full flex-col
                items-center justify-center gap-3
                sm:w-auto sm:flex-row sm:flex-wrap
              "
            >
              {!isWorldwide && (
                <button
                  type="button"
                  onClick={resetLocation}
                  className="
                    inline-flex min-h-12 w-full
                    items-center justify-center gap-2
                    rounded-full
                    bg-linear-to-r
                    from-[#AC6005] to-[#C87508]
                    px-4 py-3
                    text-[14px] font-bold text-white
                    shadow-[0_7px_20px_rgba(201,121,11,0.16)]
                    transition-all
                    hover:brightness-95
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-[#c9790b]
                    touch-manipulation
                    sm:w-auto sm:px-6
                    lg:min-h-11.25 lg:text-[12px]
                  "
                >
                  <Globe2
                    size={17}
                    aria-hidden="true"
                    className="shrink-0"
                  />

                  Show Worldwide Events
                </button>
              )}

              <Link
                to={eventsPageUrl}
                className="
                  inline-flex min-h-12 w-full
                  items-center justify-center gap-2
                  rounded-full
                  border border-[#e7d9c5]
                  bg-white px-6 py-3
                  text-[14px] font-semibold
                  text-[#9b661d]
                  transition-all
                  hover:bg-[#fff3e3]
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#c9790b]
                  touch-manipulation
                  sm:w-auto
                  lg:min-h-11.25 lg:text-[12px]
                "
              >
                Browse Events

                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* LOCATION FILTER INFORMATION */}

            {!isWorldwide && (
              <p
                className="
                  mt-5 max-w-110
                  text-[13px] leading-relaxed
                  text-[#807265]
                  lg:text-[11px]
                "
              >
                Only events matching your selected
                country or city are displayed.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
