
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Dumbbell,
  Globe2,
  Landmark,
  MapPin,
  Mic2,
  Music2,
  Search,
  Sparkles,
  Theater,
  X,
} from "lucide-react";

import { useLocationSelection } from "@/contexts/LocationContext";
import { usePublicEvents, type EventDetails } from "@/data/events";
import StatsSection from "@/components/StatsSection";

import "@fontsource/allura/400.css";

/* ==========================================================
   VIZHATICKETS — HERO SECTION

   React + Vite + TypeScript

   RESPONSIVE IMPROVEMENTS
   ----------------------------------------------------------
   - Compact mobile hero layout
   - Responsive animated headline
   - Improved mobile background visibility
   - Accessible mobile search input
   - Compact location selector
   - Four-column mobile category grid
   - Improved location popup typography
   - Minimum 44px primary touch targets
   - Preserved desktop hero design
   - Preserved global location context
   - Preserved search URL parameters
   - Preserved all countries and cities
   - Preserved statistics integration
   ========================================================== */

/* ==========================================================
   EVENT CATEGORIES
   ========================================================== */

const categories = [
  {
    name: "Concerts",
    slug: "music",
    icon: Music2,
  },
  {
    name: "Cultural",
    slug: "cultural",
    icon: Landmark,
  },
  {
    name: "Comedy",
    slug: "comedy",
    icon: Mic2,
  },
  {
    name: "Sports",
    slug: "sports",
    icon: Dumbbell,
  },
  {
    name: "Theatre",
    slug: "theatre",
    icon: Theater,
  },
  {
    name: "Festivals",
    slug: "festivals",
    icon: Sparkles,
  },
  {
    name: "Workshops",
    slug: "workshops",
    icon: Clapperboard,
  },
  {
    name: "Others",
    slug: "others",
    icon: CalendarDays,
  },
] as const;

/* ==========================================================
   LOCATION TYPES
   ========================================================== */

interface LocationGroup {
  country: string;
  flag: string;
  cities: string[];
}

interface LocationOption {
  label: string;
  value: string;
  country: string;
  flag: string;
  type: "country" | "city";
}

/* ==========================================================
   LOCATION DATA
   ========================================================== */

const LOCATION_GROUPS: LocationGroup[] = [
  {
    country: "Sri Lanka",
    flag: "🇱🇰",
    cities: [
      "Jaffna",
      "Colombo",
      "Kandy",
      "Galle",
      "Batticaloa",
      "Trincomalee",
      "Negombo",
      "Vavuniya",
      "Kilinochchi",
      "Mannar",
      "Anuradhapura",
      "Kurunegala",
      "Matara",
      "Nuwara Eliya",
      "Ratnapura",
      "Hambantota",
    ],
  },
  {
    country: "India",
    flag: "🇮🇳",
    cities: [
      "Chennai",
      "Bengaluru",
      "Mumbai",
      "New Delhi",
      "Hyderabad",
      "Coimbatore",
      "Madurai",
      "Tiruchirappalli",
      "Kochi",
      "Pune",
      "Kolkata",
    ],
  },
  {
    country: "United Kingdom",
    flag: "🇬🇧",
    cities: [
      "London",
      "Manchester",
      "Birmingham",
      "Leicester",
      "Liverpool",
      "Leeds",
      "Bristol",
      "Glasgow",
      "Edinburgh",
      "Cardiff",
    ],
  },
  {
    country: "Switzerland",
    flag: "🇨🇭",
    cities: [
      "Zurich",
      "Geneva",
      "Basel",
      "Bern",
      "Lausanne",
      "Lucerne",
    ],
  },
  {
    country: "France",
    flag: "🇫🇷",
    cities: [
      "Paris",
      "Lyon",
      "Marseille",
      "Toulouse",
      "Nice",
      "Strasbourg",
    ],
  },
  {
    country: "Germany",
    flag: "🇩🇪",
    cities: [
      "Berlin",
      "Frankfurt",
      "Munich",
      "Hamburg",
      "Cologne",
      "Stuttgart",
    ],
  },
  {
    country: "Australia",
    flag: "🇦🇺",
    cities: [
      "Sydney",
      "Melbourne",
      "Brisbane",
      "Perth",
      "Adelaide",
      "Canberra",
    ],
  },
  {
    country: "Canada",
    flag: "🇨🇦",
    cities: [
      "Toronto",
      "Vancouver",
      "Montreal",
      "Ottawa",
      "Calgary",
      "Edmonton",
    ],
  },
  {
    country: "United States",
    flag: "🇺🇸",
    cities: [
      "New York",
      "Los Angeles",
      "Chicago",
      "San Francisco",
      "Houston",
      "Boston",
    ],
  },
  {
    country: "Singapore",
    flag: "🇸🇬",
    cities: ["Singapore"],
  },
  {
    country: "United Arab Emirates",
    flag: "🇦🇪",
    cities: [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "Ajman",
    ],
  },
  {
    country: "Malaysia",
    flag: "🇲🇾",
    cities: [
      "Kuala Lumpur",
      "Penang",
      "Johor Bahru",
    ],
  },
  {
    country: "Qatar",
    flag: "🇶🇦",
    cities: ["Doha"],
  },
];

/* ==========================================================
   FLATTEN LOCATION OPTIONS
   ========================================================== */

const ALL_LOCATIONS: LocationOption[] =
  LOCATION_GROUPS.flatMap((group) => [
    {
      label: group.country,
      value: group.country,
      country: group.country,
      flag: group.flag,
      type: "country" as const,
    },

    ...group.cities.map((city) => ({
      label: city,
      value: `${city}, ${group.country}`,
      country: group.country,
      flag: group.flag,
      type: "city" as const,
    })),
  ]);

/* ==========================================================
   POPULAR LOCATIONS
   ========================================================== */

const POPULAR_LOCATIONS = [
  {
    city: "Jaffna",
    country: "Sri Lanka",
    flag: "🇱🇰",
  },
  {
    city: "Colombo",
    country: "Sri Lanka",
    flag: "🇱🇰",
  },
  {
    city: "Chennai",
    country: "India",
    flag: "🇮🇳",
  },
  {
    city: "London",
    country: "United Kingdom",
    flag: "🇬🇧",
  },
  {
    city: "Zurich",
    country: "Switzerland",
    flag: "🇨🇭",
  },
  {
    city: "Dubai",
    country: "United Arab Emirates",
    flag: "🇦🇪",
  },
];

/* ==========================================================
   LOCATION POPUP PROPS
   ========================================================== */

interface LocationPopupProps {
  open: boolean;
  selectedLocation: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}

/* ==========================================================
   LOCATION POPUP
   ========================================================== */

function LocationPopup({
  open,
  selectedLocation,
  onClose,
  onSelect,
}: LocationPopupProps) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  /* ========================================================
     FILTER COUNTRIES AND CITIES
     ======================================================== */

  const filteredLocations = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) {
      return ALL_LOCATIONS;
    }

    return ALL_LOCATIONS.filter((item) => {
      return (
        item.label.toLowerCase().includes(search) ||
        item.country.toLowerCase().includes(search) ||
        item.value.toLowerCase().includes(search)
      );
    });
  }, [query]);

  const displayedLocations = query.trim()
    ? filteredLocations
    : showAll
      ? ALL_LOCATIONS
      : [];

  /* ========================================================
     CLOSE POPUP
     ======================================================== */

  const handleClose = useCallback(() => {
    setQuery("");
    setShowAll(false);
    onClose();
  }, [onClose]);

  /* ========================================================
     SELECT LOCATION
     ======================================================== */

  const handleSelect = (value: string) => {
    onSelect(value);
    setQuery("");
    setShowAll(false);
    onClose();
  };

  /* ========================================================
     MODAL FOCUS MANAGEMENT
     ======================================================== */

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({
        preventScroll: true,
      });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;

      if (!dialog) return;

      const elements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) => element.getClientRects().length > 0
      );

      if (elements.length === 0) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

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

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);

      document.removeEventListener(
        "keydown",
        onKeyDown
      );

      document.body.style.overflow = previousOverflow;

      previousFocus?.focus({
        preventScroll: true,
      });
    };
  }, [open, handleClose]);

  /* ========================================================
     PORTAL RENDER
     ======================================================== */

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="
        fixed inset-0 z-9999
        flex items-center justify-center
        bg-black/60
        px-3 py-4
        backdrop-blur-[3px]
        sm:px-5
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-popup-title"
        className="
          flex
          max-h-[min(88dvh,720px)]
          w-full max-w-212.5
          min-w-0 flex-col
          overflow-hidden
          rounded-[20px]
          border border-[#EAD9C4]
          bg-[#FFFDF9]
          shadow-[0_28px_90px_rgba(0,0,0,0.3)]
          sm:rounded-[26px]
        "
      >
        {/* ================================================
            POPUP HEADING
            ================================================ */}

        <div
          className="
            flex shrink-0 items-start
            justify-between gap-3
            border-b border-[#EEE2D3]
            px-4 py-4
            sm:px-7 sm:py-5
          "
        >
          <div className="min-w-0">
            <p
              className="
                text-[11px]
                font-extrabold uppercase
                tracking-[0.12em]
                text-[#A85F08]
                sm:text-[10px]
                sm:tracking-[0.16em]
              "
            >
              VizhaTickets · Locations
            </p>

            <h2
              id="location-popup-title"
              className="
                mt-1 font-serif
                text-[24px]
                font-bold leading-tight
                text-[#251A12]
                sm:text-[28px]
              "
            >
              Choose Your Location
            </h2>

            <p
              className="
                mt-2
                text-[14px]
                leading-relaxed
                text-[#756553]
                sm:mt-1
                sm:text-[12px]
              "
            >
              Explore events by country or city.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close location selector"
            className="
              flex h-11 w-11
              shrink-0 items-center
              justify-center rounded-full
              border border-[#EADFCE]
              bg-white text-[#685849]
              transition
              hover:bg-[#FFF0DA]
              hover:text-[#C9790B]
              touch-manipulation
              focus-visible:outline-2
              focus-visible:outline-[#C9790B]
              sm:h-9 sm:w-9
            "
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* ================================================
            SEARCH BOX
            ================================================ */}

        <div
          className="
            shrink-0
            border-b border-[#F0E7DC]
            px-4 py-4
            sm:px-7
          "
        >
          <div
            className="
              flex h-13
              min-w-0 items-center gap-3
              rounded-[13px]
              border border-[#E6D9C8]
              bg-white px-3.5
              transition
              focus-within:border-[#D18B25]
              focus-within:ring-4
              focus-within:ring-[#C9790B]/10
              sm:h-12.5 sm:px-4
            "
          >
            <Search
              size={20}
              aria-hidden="true"
              className="shrink-0 text-[#B76A08]"
            />

            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search country or city..."
              aria-label="Search countries and cities"
              autoComplete="off"
              className="
                h-full w-full min-w-0
                bg-transparent
                text-[16px]
                text-[#30251A]
                outline-none
                placeholder:text-[#887764]
                sm:text-[14px]
              "
            />
          </div>
        </div>

        {/* ================================================
            SCROLLABLE POPUP CONTENT
            ================================================ */}

        <div
          className="
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            px-4 py-5
            sm:px-7
          "
        >
          {/* WORLDWIDE OPTION */}

          {!query.trim() && (
            <button
              type="button"
              onClick={() => handleSelect("Worldwide")}
              aria-pressed={
                selectedLocation === "Worldwide"
              }
              className="
                flex w-full min-w-0
                items-center gap-3
                rounded-[14px]
                border border-[#EBDCC7]
                bg-[#FFF5E7]
                px-3 py-3
                text-left transition
                hover:border-[#DFA750]
                hover:bg-[#FFF0D8]
                touch-manipulation
                focus-visible:outline-2
                focus-visible:outline-[#C9790B]
                sm:px-4
              "
            >
              <span
                className="
                  flex h-11 w-11
                  shrink-0 items-center
                  justify-center
                  rounded-xl
                  bg-white text-[#B76A08]
                  sm:h-10 sm:w-10
                "
              >
                <Globe2 size={22} aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className="
                    block text-[16px]
                    font-bold text-[#2C2015]
                    sm:text-[13px]
                  "
                >
                  Worldwide
                </span>

                <span
                  className="
                    mt-1 block
                    text-[13px] leading-relaxed
                    text-[#80694F]
                    sm:mt-0.5 sm:text-[11px]
                  "
                >
                  Search events across all locations
                </span>
              </span>

              {selectedLocation === "Worldwide" && (
                <Check
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-[#B76A08]"
                />
              )}
            </button>
          )}

          {/* ==============================================
              POPULAR CITIES
              ============================================== */}

          {!query.trim() && !showAll && (
            <div className="mt-6">
              <div className="mb-4 flex items-center gap-2">
                <MapPin
                  size={18}
                  aria-hidden="true"
                  className="text-[#C9790B]"
                />

                <h3
                  className="
                    text-[14px]
                    font-extrabold uppercase
                    tracking-[0.08em]
                    text-[#72502B]
                    sm:text-[12px]
                    sm:tracking-[0.12em]
                  "
                >
                  Popular Cities
                </h3>
              </div>

              <div
                className="
                  grid grid-cols-2 gap-3
                  sm:grid-cols-3
                  md:grid-cols-6
                "
              >
                {POPULAR_LOCATIONS.map((item) => {
                  const value =
                    `${item.city}, ${item.country}`;

                  const selected =
                    selectedLocation === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleSelect(value)}
                      aria-pressed={selected}
                      className={`
                        flex min-h-27 min-w-0
                        flex-col items-center
                        justify-center gap-2
                        rounded-[14px] border
                        px-2 py-3 text-center
                        transition-all duration-200
                        touch-manipulation
                        focus-visible:outline-2
                        focus-visible:outline-[#C9790B]
                        sm:min-h-24.5
                        motion-safe:hover:-translate-y-0.5
                        ${
                          selected
                            ? "border-[#D58B19] bg-[#FFF1DB]"
                            : "border-[#EADFD0] bg-white hover:border-[#DFA950] hover:bg-[#FFFBF4]"
                        }
                      `}
                    >
                      <span
                        aria-hidden="true"
                        className="text-[28px] leading-none"
                      >
                        {item.flag}
                      </span>

                      <span
                        className="
                          text-[14px] font-bold
                          text-[#362719]
                          sm:text-[12px]
                        "
                      >
                        {item.city}
                      </span>

                      <span
                        className="
                          text-[12px] leading-tight
                          text-[#806F5E]
                          sm:text-[10px]
                        "
                      >
                        {item.country}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==============================================
              ALL LOCATION RESULTS
              ============================================== */}

          {(query.trim() || showAll) && (
            <div className="mt-3">
              <p
                aria-live="polite"
                className="
                  mb-3 text-[12px]
                  font-bold uppercase
                  tracking-widest
                  text-[#8A6234]
                  sm:text-[11px]
                "
              >
                {query.trim()
                  ? `Search Results (${displayedLocations.length})`
                  : "All Countries & Cities"}
              </p>

              {displayedLocations.length === 0 ? (
                <div
                  className="
                    rounded-xl border border-dashed
                    border-[#E5D8C7]
                    px-4 py-8 text-center
                  "
                >
                  <Search
                    size={25}
                    aria-hidden="true"
                    className="mx-auto text-[#BD8A43]"
                  />

                  <p
                    className="
                      mt-3 text-[15px]
                      font-semibold text-[#493728]
                      sm:text-[13px]
                    "
                  >
                    No matching location found
                  </p>

                  <p
                    className="
                      mt-1 text-[13px]
                      leading-relaxed
                      text-[#806F5E]
                      sm:text-[11px]
                    "
                  >
                    Try another country or city name.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {displayedLocations.map((item) => {
                    const selected =
                      selectedLocation === item.value;

                    return (
                      <button
                        key={`${item.type}-${item.value}`}
                        type="button"
                        onClick={() =>
                          handleSelect(item.value)
                        }
                        aria-pressed={selected}
                        className={`
                          flex min-h-15 w-full
                          min-w-0 items-center
                          gap-3 rounded-xl
                          px-3 py-2.5
                          text-left transition
                          touch-manipulation
                          focus-visible:outline-2
                          focus-visible:outline-[#C9790B]
                          ${
                            selected
                              ? "bg-[#FFF0D8]"
                              : "hover:bg-[#FFF6E9]"
                          }
                        `}
                      >
                        <span
                          aria-hidden="true"
                          className="
                            flex h-10 w-10
                            shrink-0 items-center
                            justify-center rounded-lg
                            bg-[#FFF6E9]
                            text-[23px]
                          "
                        >
                          {item.flag}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className="
                              block text-[16px]
                              font-semibold
                              text-[#37281B]
                              sm:text-[13px]
                            "
                          >
                            {item.label}
                          </span>

                          <span
                            className="
                              mt-0.5 block
                              text-[13px]
                              text-[#806F5E]
                              sm:text-[11px]
                            "
                          >
                            {item.type === "country"
                              ? "Country"
                              : item.country}
                          </span>
                        </span>

                        {selected ? (
                          <Check
                            size={19}
                            aria-hidden="true"
                            className="shrink-0 text-[#C9790B]"
                          />
                        ) : (
                          <ChevronRight
                            size={17}
                            aria-hidden="true"
                            className="shrink-0 text-[#B7A18A]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==============================================
              VIEW ALL LOCATIONS
              ============================================== */}

          {!query.trim() && (
            <button
              type="button"
              onClick={() =>
                setShowAll((previous) => !previous)
              }
              aria-expanded={showAll}
              className="
                mt-6 flex min-h-12 w-full
                items-center justify-center gap-2
                rounded-xl
                border border-[#E9D7BD]
                bg-white px-3 py-2
                text-[14px] font-bold
                text-[#A85F08]
                transition
                hover:bg-[#FFF5E7]
                touch-manipulation
                focus-visible:outline-2
                focus-visible:outline-[#C9790B]
                sm:min-h-11 sm:text-[12px]
              "
            >
              {showAll
                ? "Show Popular Cities"
                : "View All Countries & Cities"}

              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`
                  shrink-0 transition-transform
                  motion-reduce:transition-none
                  ${showAll ? "rotate-180" : ""}
                `}
              />
            </button>
          )}
        </div>

        {/* ================================================
            POPUP FOOTER
            ================================================ */}

        <div
          className="
            flex shrink-0 flex-wrap
            items-center justify-between gap-2
            border-t border-[#EEE4D8]
            bg-[#FFFAF2]
            px-4 py-3
            sm:px-7
          "
        >
          <p
            className="
              text-[12px] leading-relaxed
              text-[#806F5E]
              sm:text-[10px]
            "
          >
            Select a country or city to continue.
          </p>

          <span
            className="
              inline-flex shrink-0
              items-center gap-1
              text-[12px] font-bold
              text-[#A85F08]
              sm:text-[10px]
            "
          >
            <Globe2 size={14} aria-hidden="true" />
            Global Events
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ==========================================================
   CATEGORY CARD
   ========================================================== */

interface CategoryCardProps {
  category: (typeof categories)[number];
  mobile?: boolean;
}

function CategoryCard({
  category,
  mobile = false,
}: CategoryCardProps) {
  const Icon = category.icon;

  /* ========================================================
     MOBILE CATEGORY CARD
     ======================================================== */

  if (mobile) {
    return (
      <Link
        to={`/categories/${category.slug}`}
        className="
          group relative flex
          min-h-22
          w-full min-w-0
          flex-col items-center
          justify-center gap-2
          rounded-[13px]
          border border-[#EEDFCB]
          bg-white
          px-1 py-3
          text-center
          shadow-[0_4px_16px_rgba(85,55,15,0.05)]
          transition-all duration-200
          hover:border-[#DEA85E]
          hover:bg-[#FFF7EA]
          active:scale-[0.97]
          touch-manipulation
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[#C9790B]
          motion-reduce:transform-none
          motion-reduce:transition-none
          sm:min-h-25
        "
      >
        <Icon
          size={26}
          strokeWidth={2.2}
          aria-hidden="true"
          className="
            shrink-0 text-[#A85B00]
            transition-transform duration-300
            group-hover:scale-110
            motion-reduce:transform-none
          "
        />

        <span
          className="
            w-full wrap-break-word
            text-[12px] font-semibold
            leading-[1.3]
            text-[#393939]
            sm:text-[14px]
          "
        >
          {category.name}
        </span>
      </Link>
    );
  }

  /* ========================================================
     ORIGINAL DESKTOP CATEGORY CARD
     ======================================================== */

  return (
    <Link
      to={`/categories/${category.slug}`}
      className="
        group relative flex h-24 w-full
        flex-col items-center justify-center
        gap-2 overflow-hidden rounded-2xl
        border border-[#EFE4D5]
        bg-white/95 px-2 text-center
        shadow-[0_5px_18px_rgba(85,55,15,0.06)]
        backdrop-blur-sm
        transition-all duration-300
        hover:-translate-y-1.5
        hover:border-[#E8BC83]
        hover:bg-[#FFFAF4]
        hover:shadow-[0_12px_28px_rgba(85,55,15,0.12)]
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#D98200]
        motion-reduce:transform-none
        motion-reduce:transition-none
        xl:h-26.25
      "
    >
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-x-0 bottom-0 h-0.75
          origin-center scale-x-0
          rounded-t-full
          bg-linear-to-r
          from-[#FFAC35]
          via-[#DF8509]
          to-[#BA6700]
          transition-transform duration-300
          group-hover:scale-x-100
        "
      />

      <div
        className="
          flex h-11.5 w-11.5
          shrink-0 items-center
          justify-center rounded-xl
          bg-linear-to-br
          from-[#C87909]
          to-[#A85B00]
          text-white
          transition-all duration-300
          group-hover:scale-110
          group-hover:brightness-110
          motion-reduce:transform-none
        "
      >
        <Icon
          size={28}
          strokeWidth={2.4}
          aria-hidden="true"
        />
      </div>

      <span
        className="
          text-[11px] font-semibold
          text-[#333]
          transition-colors duration-300
          group-hover:text-[#B96800]
          xl:text-[12px]
        "
      >
        {category.name}
      </span>
    </Link>
  );
}

/* ==========================================================
   MAIN HERO COMPONENT
   ========================================================== */

export default function HeroSection() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  /* ========================================================
     GLOBAL LOCATION STATE
     ======================================================== */

  const {
    location,
    setLocation,
  } = useLocationSelection();

  const [searchQuery, setSearchQuery] = useState("");
  const publishedEvents = usePublicEvents();
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [anchor, setAnchor] = useState<{left: number; top: number; width: number; maxHeight: number} | null>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const matchingEvents = useMemo(() => {
    const normalize = (value: string) => value.toLowerCase().trim();
    const query = normalize(searchQuery);
    if (!query) return [];
    const selected = normalize(location);
    return publishedEvents.filter((item) => {
      const place = normalize(item.location || "");
      const country = place.split(",").pop()?.trim();
      if (selected !== "worldwide" && selected !== place && selected !== country) return false;
      const haystack = normalize([item.title, item.category, item.location, item.venue,
        ...(item.artists ?? []).map(artist => artist.name), ...(item.tags ?? [])].join(" "));
      const words = haystack.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
      const searchWords = query.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
      return searchWords.length > 0 && searchWords.every(word =>
        words.some(candidate => candidate.startsWith(word))
      );
    }).sort((a,b) => Number(normalize(b.title).startsWith(query)) - Number(normalize(a.title).startsWith(query)));
  }, [publishedEvents, searchQuery, location]);
  const suggestions = matchingEvents.slice(0, 5);
  const showSuggestions = suggestionsOpen && Boolean(searchQuery.trim());

  useEffect(() => { setActiveIndex(-1); }, [searchQuery, location, publishedEvents]);
  useEffect(() => {
    if (!showSuggestions) return;
    const update = () => {
      const form = searchFormRef.current;
      const input = inputRef.current;
      if (!form || !input) return;
      const rect = form.getBoundingClientRect();
      const inputRect = input.getBoundingClientRect();
      const bottom = window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : window.innerHeight;
      const top = inputRect.bottom + 12;
      setAnchor({left: rect.left, top, width: rect.width, maxHeight: Math.max(80, Math.min(350, bottom - top - 12))});
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchFormRef.current?.contains(event.target) && !suggestionsRef.current?.contains(event.target)) setSuggestionsOpen(false);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      document.removeEventListener("pointerdown", outside);
    };
  }, [showSuggestions]);

  const selectSuggestion = (item: EventDetails) => {
    setSuggestionsOpen(false);
    navigate(`/events/${encodeURIComponent(item.slug)}`);
  };
  const handleSuggestionKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" || event.key === "Tab") { setSuggestionsOpen(false); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!searchQuery.trim() || !suggestions.length) return;
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveIndex(index => event.key === "ArrowDown" ? (index + 1) % suggestions.length : (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && showSuggestions && suggestions[activeIndex]) {
      event.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    }
  };
  useEffect(() => {
    if (showSuggestions && activeIndex >= 0) document.getElementById(`hero-event-option-${activeIndex}`)?.scrollIntoView({block: "nearest"});
  }, [activeIndex, showSuggestions]);


  const [locationPopupOpen, setLocationPopupOpen] =
    useState(false);

  /* ========================================================
     LOCATION POPUP CONTROLS
     ======================================================== */

  const openLocationPopup = useCallback(() => {
    setSuggestionsOpen(false);
    setLocationPopupOpen(true);
  }, []);

  const closeLocationPopup = useCallback(() => {
    setLocationPopupOpen(false);
  }, []);

  /* ========================================================
     GLOBAL LOCATION UPDATE
     ======================================================== */

  const handleLocationSelect = useCallback(
    (selected: string) => {
      setLocation(selected);
    },
    [setLocation]
  );

  /* ========================================================
     SEARCH SUBMISSION
     ======================================================== */

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSuggestionsOpen(false);
    const params = new URLSearchParams();

    const query = searchQuery.trim();

    if (query) {
      params.set("q", query);
    }

    if (location !== "Worldwide") {
      params.set("loc", location);
    }

    const queryString = params.toString();

    navigate(
      `/events${queryString ? `?${queryString}` : ""}`
    );
  };

  /* ========================================================
     HERO RENDER
     ======================================================== */

  return (
    <>
      <section
        aria-labelledby="vizha-hero-title"
        className="
          vizha-hero-section
          relative isolate
          w-full min-w-0
          overflow-hidden
          bg-[#FFFAF3]
        "
      >
        {/* MOBILE HERO BACKGROUND */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat md:hidden"
          style={{ backgroundImage: "url('/images/hero/hero-mobile.webp')" }}
        />

        {/* ================================================
            ORIGINAL HERO BACKGROUND
            ================================================ */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-0
            hidden md:block
            bg-cover bg-no-repeat
            bg-position-[65%_center]
            sm:bg-position-[60%_center]
            lg:bg-size-[100%_auto]
            lg:bg-position-[center_top]
          "
          style={{
            backgroundImage:
              "url('/images/hero/hero-festival-waves.webp')",
          }}
        />

        {/* ================================================
            MOBILE READABILITY OVERLAY
            ================================================ */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-1
            bg-[linear-gradient(90deg,rgba(255,250,243,0.97)_0%,rgba(255,250,243,0.88)_48%,rgba(255,250,243,0.48)_100%)]
            lg:hidden
          "
        />

        {/* MOBILE BOTTOM FADE */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-x-0 bottom-0 z-1
            h-16
            bg-linear-to-t
            from-[#FFFAF3] to-transparent
            lg:hidden
          "
        />

        {/* ================================================
            ORIGINAL DESKTOP READABILITY OVERLAY
            ================================================ */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-1
            hidden
            bg-linear-to-r
            from-white/25
            via-white/5
            to-transparent
            lg:block
          "
        />

        {/* ================================================
            HERO MAIN CONTENT
            ================================================ */}

        <div
          className="
            vizha-container
            relative z-10
            mx-auto min-w-0
          "
        >
          <div
            className="
              relative flex min-h-0
              items-center
              py-9
              sm:min-h-115 sm:py-12
              lg:min-h-147.5 lg:py-10
              xl:min-h-155
              2xl:min-h-162.5
            "
          >
            <motion.div
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 16,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                relative z-20
                w-full min-w-0
                max-w-180
                lg:max-w-162.5
                xl:max-w-180
              "
            >
              {/* ==========================================
                  TOP TAGLINE
                  ========================================== */}

              <div
                className="
                  mb-4 flex items-center gap-2.5
                  sm:mb-6 sm:gap-3
                  lg:mb-5
                "
              >
                <span
                  aria-hidden="true"
                  className="
                    h-0.5 w-6 shrink-0
                    rounded-full bg-[#D78009]
                    sm:w-7
                  "
                />

                <p
                  className="
                    text-[11px] font-bold
                    uppercase
                    leading-relaxed
                    tracking-[0.12em]
                    text-[#A85F08]
                    sm:text-[12px]
                    sm:tracking-[0.19em]
                    lg:text-[#BF7009]
                  "
                >
                  Live Events. Real Experiences.
                </p>
              </div>

              {/* ==========================================
                  MAIN ANIMATED HEADLINE
                  ========================================== */}

              <h1
                id="vizha-hero-title"
                aria-label="Discover Amazing Events Around You"
                className="
                  vizha-heading
                  w-full max-w-150
                  font-bold text-[#171717]
                  text-[clamp(1.625rem,7.7vw,2.25rem)]
                  leading-[1.15]
                  tracking-[-0.035em]
                  sm:text-[42px]
                  lg:max-w-[48vw]
                  lg:text-[clamp(2.25rem,3.8vw,3.75rem)]
                  lg:leading-[1.12]
                  xl:max-w-150
                "
              >
                {/* LINE ONE */}

                <span className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    aria-hidden="true"
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 45,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.85,
                      delay: reducedMotion ? 0 : 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="block"
                  >
                    Discover Amazing
                  </motion.span>
                </span>

                {/* LINE TWO */}

                <span className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    aria-hidden="true"
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 45,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.85,
                      delay: reducedMotion ? 0 : 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="
                      block
                      bg-linear-to-r
                      from-[#A85B00]
                      via-[#B76A06]
                      to-[#925000]
                      bg-clip-text text-transparent
                      lg:from-[#C77708]
                      lg:via-[#DC8708]
                      lg:to-[#BC6B00]
                    "
                  >
                    Events Around
                    <span className="lg:hidden"> You</span>
                  </motion.span>
                </span>

                {/* ORIGINAL DESKTOP THIRD LINE */}

                <span
                  className="
                    hidden overflow-hidden
                    pb-[0.08em]
                    lg:block
                  "
                >
                  <motion.span
                    aria-hidden="true"
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 45,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.85,
                      delay: reducedMotion ? 0 : 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="
                      block w-fit
                      bg-linear-to-r
                      from-[#C77708]
                      via-[#DC8708]
                      to-[#BC6B00]
                      bg-clip-text
                      text-transparent
                    "
                  >
                    You
                  </motion.span>
                </span>
              </h1>

              {/* ==========================================
                  HERO DESCRIPTION
                  ========================================== */}

              <p
                className="
                  mt-4 max-w-147.5
                  text-[16px]
                  leading-[1.65]
                  text-[#514B44]
                  sm:mt-5
                  lg:mt-6
                  lg:leading-[1.8]
                  lg:text-[#515151]
                "
              >
                <span className="lg:hidden">
                  Discover concerts, festivals, sports and
                  unforgettable experiences near you.
                </span>

                <span className="hidden lg:inline">
                  From concerts to cultural festivals,
                  comedy shows, sports, theatre, and more —
                  find and book tickets for the best events
                  near you.
                </span>
              </p>

              {/* ==========================================
                  RESPONSIVE SEARCH FORM
                  ========================================== */}

              <form
                ref={searchFormRef}
                role="search"
                aria-label="Find events"
                onSubmit={handleSearch}
                className="
                  relative mt-6
                  w-full min-w-0
                  max-w-176.25
                  sm:mt-7
                  lg:mt-8
                "
              >
                {/* ========================================
                    MOBILE SEARCH
                    ======================================== */}

                <div className="lg:hidden">
                  <div
                    className="
                      flex min-h-14
                      w-full min-w-0
                      items-center gap-2
                      rounded-[14px]
                      border border-[#EADFD0]
                      bg-white
                      p-1.5 pl-3.5
                      shadow-[0_8px_28px_rgba(85,55,15,0.10)]
                      transition
                      focus-within:border-[#D48718]
                      focus-within:ring-2
                      focus-within:ring-[#D48718]/15
                    "
                  >
                    <Search
                      size={20}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0 text-[#B76A08]"
                    />

                    <input
                      type="search"
                      name="q"
                      aria-label="Search events, artists or cities"
                      autoComplete="off"
                      value={searchQuery}
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={showSuggestions}
                      aria-controls={showSuggestions ? "hero-event-suggestions" : undefined}
                      aria-activedescendant={showSuggestions && suggestions[activeIndex] ? `hero-event-option-${activeIndex}` : undefined}
                      onFocus={(event) => { inputRef.current = event.currentTarget; setSuggestionsOpen(true); }}
                      onKeyDown={handleSuggestionKey}
                      onChange={(event) => { inputRef.current = event.currentTarget; setSearchQuery(event.target.value); setSuggestionsOpen(true); setActiveIndex(-1); }}
                      placeholder="Search events..."
                      className="
                        h-11 w-full min-w-0
                        flex-1 bg-transparent
                        text-[16px] font-medium
                        text-[#292929]
                        outline-none
                        placeholder:font-normal
                        placeholder:text-[#777]
                      "
                    />

                    <button
                      type="submit"
                      aria-label="Search events"
                      className="
                        inline-flex h-11 w-12
                        shrink-0 items-center
                        justify-center
                        rounded-[10px]
                        bg-linear-to-r
                        from-[#AC6005]
                        to-[#B76A08]
                        text-white
                        shadow-[0_4px_12px_rgba(193,105,0,0.18)]
                        transition
                        active:scale-95
                        touch-manipulation
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-[#C9790B]
                        motion-reduce:transform-none
                      "
                    >
                      <Search
                        size={21}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* MOBILE LOCATION SELECTOR */}

                  <button
                    type="button"
                    onClick={openLocationPopup}
                    aria-haspopup="dialog"
                    aria-expanded={locationPopupOpen}
                    aria-label={`Select event location. Current selection: ${location}`}
                    className="
                      mt-2 inline-flex
                      min-h-11 max-w-full
                      items-center gap-2
                      rounded-xl px-2
                      text-left text-[14px]
                      font-semibold
                      text-[#92550A]
                      transition
                      hover:bg-white/70
                      touch-manipulation
                      focus-visible:outline-2
                      focus-visible:outline-[#C9790B]
                    "
                  >
                    <MapPin
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0"
                    />

                    <span
                      className="min-w-0 truncate"
                      title={location}
                    >
                      {location}
                    </span>

                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                  </button>
                </div>

                {/* ========================================
                    ORIGINAL DESKTOP SEARCH
                    ======================================== */}

                <div
                  className="
                    hidden
                    overflow-hidden
                    rounded-[17px]
                    border border-[#EADFD0]
                    bg-white/95
                    shadow-[0_10px_32px_rgba(85,55,15,0.10)]
                    backdrop-blur-lg
                    transition-all duration-300
                    focus-within:border-[#E7B371]
                    focus-within:shadow-[0_12px_35px_rgba(130,75,10,0.13)]
                    lg:flex lg:min-h-16.5
                    lg:items-stretch
                  "
                >
                  {/* DESKTOP SEARCH INPUT */}

                  <div
                    className="
                      flex min-h-14.75
                      min-w-0 flex-1
                      items-center gap-3 px-5
                    "
                  >
                    <Search
                      size={20}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0 text-[#D47B07]"
                    />

                    <input
                      type="search"
                      name="desktop-q"
                      aria-label="Search events, artists or cities"
                      autoComplete="off"
                      value={searchQuery}
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={showSuggestions}
                      aria-controls={showSuggestions ? "hero-event-suggestions" : undefined}
                      aria-activedescendant={showSuggestions && suggestions[activeIndex] ? `hero-event-option-${activeIndex}` : undefined}
                      onFocus={(event) => { inputRef.current = event.currentTarget; setSuggestionsOpen(true); }}
                      onKeyDown={handleSuggestionKey}
                      onChange={(event) => { inputRef.current = event.currentTarget; setSearchQuery(event.target.value); setSuggestionsOpen(true); setActiveIndex(-1); }}
                      placeholder="Search events, artists, cities..."
                      className="
                        h-12.5 w-full min-w-0
                        bg-transparent
                        text-[14px] font-medium
                        text-[#292929]
                        outline-none
                        placeholder:font-normal
                        placeholder:text-[#929292]
                      "
                    />
                  </div>

                  {/* DESKTOP LOCATION SELECTOR */}

                  <div
                    className="
                      relative flex min-h-14.25
                      w-45 min-w-45
                      items-stretch
                      border-l border-[#EEE6DC]
                    "
                  >
                    <button
                      type="button"
                      onClick={openLocationPopup}
                      aria-haspopup="dialog"
                      aria-expanded={locationPopupOpen}
                      aria-label={`Select event location. Current selection: ${location}`}
                      className="
                        group flex w-full min-w-0
                        items-center gap-2.5
                        px-4 text-left
                        text-[13px] font-medium
                        text-[#373737]
                        transition
                        hover:bg-[#FFF8ED]
                        focus-visible:outline-2
                        focus-visible:-outline-offset-2
                        focus-visible:outline-[#D48718]
                      "
                    >
                      <MapPin
                        size={19}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0 text-[#D47B07]"
                      />

                      <span
                        className="min-w-0 flex-1 truncate"
                        title={location}
                      >
                        {location}
                      </span>

                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className="
                          shrink-0 text-[#454545]
                          transition-transform duration-200
                          group-hover:translate-y-0.5
                        "
                      />
                    </button>
                  </div>

                  {/* DESKTOP SEARCH BUTTON */}

                  <button
                    type="submit"
                    className="
                      group m-2 flex min-h-12.25
                      shrink-0 items-center
                      justify-center gap-2
                      rounded-[10px]
                      bg-linear-to-r
                      from-[#DF870B]
                      via-[#CF7907]
                      to-[#BD6902]
                      px-6 text-[13px]
                      font-bold text-white
                      shadow-[0_5px_15px_rgba(193,105,0,0.15)]
                      outline-none
                      transition-all duration-300
                      hover:brightness-105
                      hover:shadow-[0_8px_20px_rgba(193,105,0,0.25)]
                      focus-visible:ring-2
                      focus-visible:ring-[#E99A35]
                      focus-visible:ring-offset-2
                    "
                  >
                    <Search
                      size={17}
                      strokeWidth={2.2}
                      aria-hidden="true"
                      className="
                        transition-transform duration-300
                        group-hover:scale-110
                        motion-reduce:transform-none
                      "
                    />

                    <span>Search Events</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================================================
          STATISTICS SECTION

          Existing StatsSection component is preserved.
          ================================================== */}

      <section
        aria-label="VizhaTickets statistics"
        className="
          hidden md:block
          relative z-30
          w-full min-w-0
          bg-[#FFFAF3]
          pt-0 pb-2
          lg:-mt-20
        "
      >
        <StatsSection />
      </section>

      {/* ==================================================
          EXPLORE EVENT CATEGORIES
          ================================================== */}

      <section
        aria-label="Explore event categories"
        className="
          hidden md:block
          w-full min-w-0
          bg-[#FFFAF3]
        "
      >
        <div
          className="
            vizha-container
            relative mx-auto min-w-0
          "
        >
          {/* ==============================================
              MOBILE AND TABLET CATEGORY GRID
              ============================================== */}

          <div className="pb-9 pt-5 lg:hidden">
            <div
              className="
                mb-4 flex min-w-0
                flex-wrap items-center
                justify-between
                gap-x-2 gap-y-1
              "
            >
              <h2
                className="
                  vizha-heading
                  text-[24px] font-bold
                  leading-tight
                  tracking-tight
                  text-[#292929]
                  sm:text-[28px]
                "
              >
                Explore Categories
              </h2>

              <Link
                to="/categories"
                className="
                  inline-flex min-h-11
                  shrink-0 items-center
                  gap-1 whitespace-nowrap
                  rounded-lg
                  text-[14px] font-semibold
                  text-[#A85F08]
                  transition
                  hover:text-[#925000]
                  touch-manipulation
                  focus-visible:outline-2
                  focus-visible:outline-[#C9790B]
                "
              >
                View All

                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* FOUR COLUMNS × TWO ROWS */}

            <div
              className="
                grid w-full min-w-0
                grid-cols-4 gap-2
                sm:gap-4
              "
            >
              {categories.map((category) => (
                <CategoryCard
                  key={category.slug}
                  category={category}
                  mobile
                />
              ))}
            </div>
          </div>

          {/* ==============================================
              ORIGINAL DESKTOP CATEGORY CARDS
              ============================================== */}

          <div
            className="
              relative z-30 hidden
              pb-10 pt-3
              lg:block
              xl:pb-12
            "
          >
            <div
              className="
                mb-5 flex
                items-center justify-between
              "
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="
                    h-6 w-0.75
                    rounded-full
                    bg-linear-to-b
                    from-[#FFAE32]
                    to-[#CB7200]
                  "
                />

                <div>
                  <h2
                    className="
                      text-[18px] font-bold
                      tracking-[-0.02em]
                      text-[#222]
                    "
                  >
                    Explore Categories
                  </h2>

                  <p
                    className="
                      mt-0.5 text-[12px]
                      text-[#777]
                    "
                  >
                    Find the experiences you love
                  </p>
                </div>
              </div>

              <Link
                to="/categories"
                className="
                  group inline-flex
                  items-center gap-1.5
                  rounded-full
                  px-3 py-2
                  text-[12px] font-bold
                  text-[#C47709]
                  transition-all duration-200
                  hover:bg-[#FFF3E3]
                  hover:text-[#A95D00]
                  focus-visible:outline-2
                  focus-visible:outline-[#C9790B]
                "
              >
                View All Categories

                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="
                    transition-transform duration-300
                    group-hover:translate-x-0.5
                    group-hover:-translate-y-0.5
                    motion-reduce:transform-none
                  "
                />
              </Link>
            </div>

            {/* DESKTOP EIGHT-COLUMN GRID */}

            <div
              className="
                grid grid-cols-8
                gap-3 xl:gap-4
              "
            >
              {categories.map((category, index) => (
                <motion.div
                  key={category.slug}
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
                    duration: reducedMotion ? 0 : 0.4,
                    delay: reducedMotion
                      ? 0
                      : index * 0.045,
                  }}
                  className="min-w-0"
                >
                  <CategoryCard category={category} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          GLOBAL LOCATION POPUP
          ================================================== */}

      {showSuggestions && anchor && typeof document !== "undefined" && createPortal(
        <div ref={suggestionsRef} style={{position: "fixed", ...anchor, zIndex: 1000}} className="overflow-y-auto overscroll-contain rounded-2xl border border-[#EAD9C4] bg-white p-2 shadow-[0_16px_45px_rgba(65,40,10,0.20)]">
          <div className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#80694F]" aria-live="polite">
            <span>Matching events</span><span>{matchingEvents.length} found</span>
          </div>
          <div id="hero-event-suggestions" role="listbox" aria-label="Matching events">
            {suggestions.map((item, index) => (
              <div key={item.slug} id={`hero-event-option-${index}`} role="option" aria-selected={activeIndex === index}
                onMouseEnter={() => setActiveIndex(index)} onMouseDown={event => event.preventDefault()} onClick={() => selectSuggestion(item)}
                className={`group flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-colors ${activeIndex === index ? "bg-[#FFF0DA]" : "hover:bg-[#FFF7EB]"}`}>
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-[#FFF0DA]">
                  <CalendarDays className="absolute inset-0 m-auto text-[#B76A08]" size={22}/>
                  {item.image && <img src={item.image} alt="" className="relative h-full w-full object-cover" onError={event => { event.currentTarget.style.display = "none"; }}/>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-[#292929]">{item.title}</p>
                  <p className="mt-0.5 truncate text-xs text-[#A85F08]">{item.category}{item.date ? ` · ${item.date}` : ""}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#756553]"><MapPin size={13} className="shrink-0"/><span className="truncate">{item.location}</span></p>
                </div>
                <ChevronRight size={17} className="shrink-0 text-[#C9790B]"/>
              </div>
            ))}
          </div>
          {!suggestions.length ? <div className="px-3 py-5 text-center text-sm text-[#756553]">No matching events found. Try another name or location.</div> :
            <button type="button" onClick={() => searchFormRef.current?.requestSubmit()} className="mt-1 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-t border-[#EEE4D8] text-sm font-semibold text-[#A85F08] hover:bg-[#FFF7EB]">View all matching events <ArrowUpRight size={15}/></button>}
        </div>, document.body
      )}

      <LocationPopup
        open={locationPopupOpen}
        selectedLocation={location}
        onClose={closeLocationPopup}
        onSelect={handleLocationSelect}
      />
    </>
  );
}
