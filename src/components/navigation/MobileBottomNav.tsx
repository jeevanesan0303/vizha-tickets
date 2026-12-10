
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { createPortal } from "react-dom";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  House,
  CalendarDays,
  Search,
  UserRound,
  ArrowRight,
  X,
  Ticket,
} from "lucide-react";

import {
  useCustomerSession,
} from "../../lib/customerSession";

import {
  useAuthModal,
} from "../../contexts/AuthModalContext";

/* ==========================================================
   VIZHATICKETS — MOBILE BOTTOM NAVIGATION
   ========================================================== */

const NAV_ITEM_CLASS = `
  group relative flex
  min-h-12 min-w-0 w-full
  flex-col items-center justify-center
  gap-0.5 rounded-xl px-1 py-1

  text-center
  outline-none
  touch-manipulation

  transition-colors duration-200

  focus-visible:ring-2
  focus-visible:ring-[#c9790b]
  focus-visible:ring-inset

  motion-reduce:transition-none
`;

interface NavigationIconProps {
  active: boolean;
  children: React.ReactNode;
}

function NavigationIcon({
  active,
  children,
}: NavigationIconProps) {
  return (
    <span
      className={`
        flex h-8 w-12 shrink-0
        items-center justify-center
        rounded-xl

        transition-colors duration-200

        ${
          active
            ? "bg-[#fff0dc] text-[#b66b08]"
            : "bg-transparent text-[#666666] group-hover:bg-[#fff7ed]"
        }
      `}
    >
      {children}
    </span>
  );
}

function NavigationLabel({
  active,
  children,
}: NavigationIconProps) {
  return (
    <span
      className={`
        text-[12px] leading-4

        ${
          active
            ? "font-bold text-[#a85f08]"
            : "font-medium text-[#666666]"
        }
      `}
    >
      {children}
    </span>
  );
}

/* ==========================================================
   MAIN COMPONENT
   ========================================================== */

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated } =
    useCustomerSession();

  const { openLogin } = useAuthModal();

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const searchInputRef =
    useRef<HTMLInputElement>(null);

  const searchButtonRef =
    useRef<HTMLButtonElement>(null);

  const searchDialogRef =
    useRef<HTMLDivElement>(null);

  const pathname =
    location.pathname.replace(/\/+$/, "") || "/";

  const isHome = pathname === "/";

  const isEvents =
    pathname === "/events" ||
    pathname.startsWith("/events/") ||
    pathname.startsWith("/event/") ||
    pathname === "/categories" ||
    pathname.startsWith("/categories/");

  const isProfile =
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    pathname === "/my-tickets" ||
    pathname === "/my-bookings" ||
    pathname === "/dashboard";

  /* CLOSE SEARCH AFTER ROUTE CHANGE */

  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  /* CLOSE SEARCH WHEN SWITCHING TO DESKTOP */

  useEffect(() => {
    const mediaQuery =
      window.matchMedia("(min-width: 768px)");

    const handleChange = () => {
      if (mediaQuery.matches) {
        setSearchOpen(false);
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleChange
      );
    };
  }, []);

  /* ========================================================
     SEARCH DIALOG ACCESSIBILITY
     ======================================================== */

  useEffect(() => {
    if (!searchOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSearchOpen(false);
        return;
      }

      if (
        event.key !== "Tab" ||
        !searchDialogRef.current
      ) {
        return;
      }

      const focusable =
        searchDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]'
        );

      if (!focusable.length) return;

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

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
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.cancelAnimationFrame(frame);

      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      searchButtonRef.current?.focus({
        preventScroll: true,
      });
    };
  }, [searchOpen]);

  /* SEARCH SUBMISSION */

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const query = searchQuery.trim();

    const params = new URLSearchParams();

    if (query) {
      params.set("q", query);
    }

    const currentLocation =
      new URLSearchParams(
        location.search
      ).get("loc");

    if (
      currentLocation &&
      currentLocation.toLowerCase() !== "worldwide"
    ) {
      params.set("loc", currentLocation);
    }

    const queryString = params.toString();

    setSearchOpen(false);

    navigate(
      queryString
        ? `/events?${queryString}`
        : "/events"
    );
  };

  /* OPEN SEARCH */

  const handleOpenSearch = () => {
    const existingQuery =
      new URLSearchParams(
        location.search
      ).get("q") || "";

    setSearchQuery(existingQuery);
    setSearchOpen(true);
  };

  /* CUSTOMER PROFILE */

  const handleProfile = () => {
    setSearchOpen(false);

    if (isAuthenticated) {
      navigate("/profile");
    } else {
      openLogin();
    }
  };

  return (
    <>
      {/* ====================================================
          MOBILE BOTTOM NAVIGATION BAR
          ==================================================== */}

      <nav
        aria-label="Mobile bottom navigation"
        className="
          vizha-mobile-bottom-nav

          fixed inset-x-0 bottom-0
          z-40

          grid-cols-4
          gap-1

          border-t border-[#eee4d8]
          bg-white/98

          shadow-[0_-5px_25px_rgba(69,40,12,0.08)]
          backdrop-blur-xl

          md:hidden
        "
        style={{
          paddingLeft:
            "max(8px, env(safe-area-inset-left, 0px))",

          paddingRight:
            "max(8px, env(safe-area-inset-right, 0px))",

          paddingTop: "5px",

          paddingBottom:
            "calc(5px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {/* HOME */}

        <Link
          to="/"
          aria-current={
            isHome ? "page" : undefined
          }
          className={NAV_ITEM_CLASS}
        >
          <NavigationIcon active={isHome}>
            <House
              size={23}
              strokeWidth={isHome ? 2.3 : 1.8}
              aria-hidden="true"
            />
          </NavigationIcon>

          <NavigationLabel active={isHome}>
            Home
          </NavigationLabel>
        </Link>

        {/* EVENTS */}

        <Link
          to="/events"
          aria-current={
            isEvents ? "page" : undefined
          }
          className={NAV_ITEM_CLASS}
        >
          <NavigationIcon active={isEvents}>
            <CalendarDays
              size={23}
              strokeWidth={isEvents ? 2.3 : 1.8}
              aria-hidden="true"
            />
          </NavigationIcon>

          <NavigationLabel active={isEvents}>
            Events
          </NavigationLabel>
        </Link>

        {/* SEARCH */}

        <button
          ref={searchButtonRef}
          type="button"
          aria-label="Search events"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          onClick={handleOpenSearch}
          className={NAV_ITEM_CLASS}
        >
          <NavigationIcon active={searchOpen}>
            <Search
              size={23}
              strokeWidth={searchOpen ? 2.3 : 1.8}
              aria-hidden="true"
            />
          </NavigationIcon>

          <NavigationLabel active={searchOpen}>
            Search
          </NavigationLabel>
        </button>

        {/* PROFILE */}

        <button
          type="button"
          onClick={handleProfile}
          aria-label={
            isAuthenticated
              ? "Open my profile"
              : "Sign in to your account"
          }
          aria-haspopup={
            isAuthenticated ? undefined : "dialog"
          }
          aria-current={
            isProfile ? "page" : undefined
          }
          className={NAV_ITEM_CLASS}
        >
          <NavigationIcon active={isProfile}>
            <UserRound
              size={23}
              strokeWidth={isProfile ? 2.3 : 1.8}
              aria-hidden="true"
            />
          </NavigationIcon>

          <NavigationLabel active={isProfile}>
            Profile
          </NavigationLabel>
        </button>
      </nav>

      {/* ====================================================
          MOBILE SEARCH DIALOG
          ==================================================== */}

      {searchOpen &&
        createPortal(
          <div
            className="
              fixed inset-0 z-[120]
              flex items-start justify-center

              overflow-y-auto
              overscroll-contain

              bg-black/45
              px-4 pb-6

              backdrop-blur-[3px]

              md:hidden
            "
            style={{
              paddingTop:
                "calc(16px + env(safe-area-inset-top, 0px))",
            }}
            onClick={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                setSearchOpen(false);
              }
            }}
          >
            <div
              ref={searchDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-search-title"
              className="
                relative
                w-full min-w-0 max-w-lg

                rounded-[24px]
                border border-[#f0e2d1]
                bg-[#fffaf3]

                p-4

                shadow-[0_24px_80px_rgba(0,0,0,0.22)]

                sm:p-6
              "
            >
              {/* SEARCH HEADER */}

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2
                    id="mobile-search-title"
                    className="
                      text-[22px]
                      font-extrabold
                      tracking-tight
                      text-[#292019]
                    "
                  >
                    Discover Events
                  </h2>

                  <p className="mt-1 text-sm leading-relaxed text-[#75685b]">
                    Find your next unforgettable experience.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center

                    rounded-full
                    border border-[#eee1d2]
                    bg-white text-[#55483b]

                    focus-visible:ring-2
                    focus-visible:ring-[#c9790b]
                  "
                >
                  <X size={22} aria-hidden="true" />
                </button>
              </div>

              {/* SEARCH FORM */}

              <form
                role="search"
                aria-label="Search for events"
                onSubmit={handleSearch}
                className="mt-5"
              >
                <div
                  className="
                    flex min-w-0 items-center
                    gap-2 rounded-xl

                    border border-[#eadcc9]
                    bg-white px-3 py-1

                    focus-within:border-[#c9790b]
                    focus-within:ring-2
                    focus-within:ring-[#c9790b]/15
                  "
                >
                  <Search
                    size={21}
                    aria-hidden="true"
                    className="shrink-0 text-[#c9790b]"
                  />

                  <input
                    ref={searchInputRef}
                    type="search"
                    enterKeyHint="search"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    aria-label="Search events, artists or cities"
                    placeholder="Events, artists, cities..."
                    className="
                      h-12 w-full min-w-0 flex-1

                      bg-transparent
                      text-base text-[#292019]

                      outline-none
                      placeholder:text-[#928477]
                    "
                  />
                </div>

                <button
                  type="submit"
                  className="
                    mt-3 flex min-h-12 w-full
                    items-center justify-center gap-2

                    rounded-xl

                    bg-linear-to-r
                    from-[#ad6105]
                    to-[#c9790b]

                    px-4 text-[15px]
                    font-bold text-white

                    shadow-[0_5px_16px_rgba(180,102,8,0.15)]

                    touch-manipulation

                    focus-visible:ring-2
                    focus-visible:ring-[#c9790b]
                    focus-visible:ring-offset-2
                  "
                >
                  Search Events

                  <ArrowRight
                    size={19}
                    aria-hidden="true"
                  />
                </button>
              </form>

              {/* BROWSE ALL EVENTS */}

              <Link
                to="/events"
                onClick={() => setSearchOpen(false)}
                className="
                  mt-3 flex min-h-11 w-full
                  items-center justify-center gap-2

                  rounded-xl
                  text-[14px]
                  font-semibold text-[#a85f08]

                  hover:bg-[#fff0dc]

                  focus-visible:ring-2
                  focus-visible:ring-[#c9790b]
                "
              >
                <Ticket
                  size={18}
                  aria-hidden="true"
                />

                Browse All Events
              </Link>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
