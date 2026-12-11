"use client";

import { Link, useLocation } from "react-router-dom";

import { useEffect, useRef, useState } from "react";

import {
  CalendarDays,
  ChevronRight,
  Grid2X2,
  Headset,
  Home,
  Menu,
  UserRound,
  X,
} from "lucide-react";

import { useCustomerSession } from "../../lib/customerSession";
import CustomerMenu from "./CustomerMenu";
import { useAuthModal } from "../../contexts/AuthModalContext";

/* ==========================================================
   VIZHATICKETS — PREMIUM RESPONSIVE HEADER
========================================================== */

const navigation = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Events",
    href: "/events",
    icon: CalendarDays,
  },
  {
    label: "Categories",
    href: "/categories",
    icon: Grid2X2,
  },
  {
    label: "About Us",
    href: "/about",
    icon: UserRound,
  },
  {
    label: "Contact Us",
    href: "/contact",
    icon: Headset,
  },
] as const;

/* ==========================================================
   SHARED BUTTON STYLES
========================================================== */

const MOBILE_CONTROL_CLASS = `
  inline-flex h-11 w-11 min-h-11 min-w-11
  shrink-0 cursor-pointer
  items-center justify-center
  border outline-none
  touch-manipulation
  transition-colors duration-200
  focus-visible:ring-2
  focus-visible:ring-[#f58200]
  focus-visible:ring-offset-2
`;

const SIGN_IN_CLASS = `
  group inline-flex h-11.5 min-w-0
  cursor-pointer items-center justify-center
  gap-1.5 whitespace-nowrap rounded-full
  border border-[#f1d2af]
  bg-white px-3
  font-semibold text-[#262626]
  outline-none touch-manipulation
  transition-all duration-300
  hover:border-[#eb8e21]
  hover:bg-[#fff8ef]
  hover:shadow-[0_5px_15px_rgba(232,122,0,0.09)]
  focus-visible:ring-2
  focus-visible:ring-[#f58200]
  focus-visible:ring-offset-2
  motion-reduce:transform-none
`;

/* ==========================================================
   HEADER COMPONENT
========================================================== */

export default function Header() {
  const { pathname } = useLocation();

  const { customer, isAuthenticated } =
    useCustomerSession();

  const { openLogin } = useAuthModal();

  /* HEADER STATE */

  const [mobilePanel, setMobilePanel] = useState({
    pathname,
    open: false,
  });

  const [isScrolled, setIsScrolled] =
    useState(false);

  const headerRef = useRef<HTMLElement>(null);

  const mobileMenuButtonRef =
    useRef<HTMLButtonElement>(null);

  /* ROUTE-AWARE MENU STATE */

  const mobileOpen =
    mobilePanel.pathname === pathname &&
    mobilePanel.open;

  const normalizedPath =
    pathname === "/"
      ? "/"
      : pathname.replace(/\/+$/, "");

  const showAuthButtons = !isAuthenticated;

  /* ACTIVE NAVIGATION */

  const isActive = (href: string): boolean => {
    if (href === "/") {
      return normalizedPath === "/";
    }

    return (
      normalizedPath === href ||
      normalizedPath.startsWith(`${href}/`)
    );
  };

  /* CLOSE MOBILE MENU */

  const closeMenus = () => {
    setMobilePanel({
      pathname,
      open: false,
    });
  };

  const handleNavigation = () => {
    closeMenus();
  };

  /* SIGN IN POPUP */

  const handleSignIn = () => {
    closeMenus();

    if (!isAuthenticated) {
      openLogin();
    }
  };

  /* TOGGLE MOBILE MENU */

  const toggleMobileMenu = () => {
    setMobilePanel({
      pathname,
      open: !mobileOpen,
    });
  };

  /* ========================================================
     COMPACT HEADER ON SCROLL
  ======================================================== */

  useEffect(() => {
    let frame = 0;

    const updateScrollState = () => {
      setIsScrolled((previous) => {
        const scrollY = window.scrollY;

        if (previous) {
          return scrollY > 12;
        }

        return scrollY > 48;
      });
    };

    const handleScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateScrollState();
      });
    };

    updateScrollState();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  /* ========================================================
     ESCAPE KEY AND OUTSIDE CLICK
  ======================================================== */

  useEffect(() => {
    if (!mobileOpen) return;

    const closePanel = () => {
      setMobilePanel({
        pathname,
        open: false,
      });
    };

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented
      ) {
        return;
      }

      closePanel();

      mobileMenuButtonRef.current?.focus();
    };

    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        closePanel();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [mobileOpen, pathname]);

  /* CLOSE MOBILE MENU AT DESKTOP WIDTH */

  useEffect(() => {
    const mediaQuery =
      window.matchMedia("(min-width: 1280px)");

    const handleBreakpoint = () => {
      if (mediaQuery.matches) {
        setMobilePanel({
          pathname,
          open: false,
        });
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleBreakpoint
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleBreakpoint
      );
    };
  }, [pathname]);

  /* ========================================================
     MAIN HEADER
  ======================================================== */

  return (
    <header
      ref={headerRef}
      className={`
        sticky top-0 z-50
        w-full min-w-0 max-w-full
        bg-white/95 backdrop-blur-xl
        px-3
        transition-[padding,box-shadow]
        duration-300
        motion-reduce:transition-none
        sm:px-5 lg:px-6
        xl:bg-white/90 xl:py-3.5

        ${
          isScrolled
            ? "py-1 shadow-[0_3px_15px_rgba(50,30,10,0.05)] xl:shadow-none"
            : "py-2"
        }
      `}
    >
      <div className="mx-auto w-full min-w-0 max-w-[1900px]">

        {/* HEADER CONTAINER */}

        <div
          className="
            relative w-full min-w-0 max-w-full
            overflow-visible
            rounded-2xl
            border border-[#f1e8dc]
            bg-white
            shadow-[0_4px_20px_rgba(89,56,17,0.05)]
            transition-shadow duration-300
            xl:rounded-[22px]
            xl:shadow-[0_8px_35px_rgba(89,56,17,0.07)]
            xl:hover:shadow-[0_12px_40px_rgba(89,56,17,0.09)]
          "
        >

          {/* MAIN HEADER ROW */}

          <div
            className={`
              flex w-full min-w-0 max-w-full
              items-center justify-between
              gap-3 px-2.5
              transition-[min-height]
              duration-300
              motion-reduce:transition-none
              sm:gap-3 sm:px-5
              lg:gap-3 lg:px-5
              xl:min-h-21 xl:gap-5 xl:px-5
              2xl:min-h-22.5
              2xl:gap-8 2xl:px-8

              ${
                isScrolled
                  ? "min-h-13 sm:min-h-15"
                  : "min-h-14 sm:min-h-17"
              }
            `}
          >

            {/* ORIGINAL TAMIL LOGO */}

            <Link
              to="/"
              aria-label="Vizha Tickets - Home"
              onClick={handleNavigation}
              className="
                group relative flex
                min-h-11 min-w-0
                flex-1 items-center
                rounded-lg outline-none
                focus-visible:ring-2
                focus-visible:ring-[#ef8500]
                focus-visible:ring-offset-2
                xl:flex-none xl:shrink-0
              "
            >
              <img
                src="/images/branding/vizha-logo.png"
                alt="Vizha Tickets"
                width={260}
                height={82}
                loading="eager"
                decoding="async"
                sizes="
                  (max-width: 374px) 132px,
                  (max-width: 640px) 155px,
                  (max-width: 1535px) 185px,
                  220px
                "
                className={`
                  block h-auto max-w-full
                  object-contain
                  transition-[width,transform]
                  duration-300 ease-out
                  motion-reduce:transition-none
                  motion-reduce:transform-none
                  sm:w-46.25
                  lg:w-47.5
                  xl:w-43.75
                  2xl:w-55
                  xl:group-hover:scale-[1.025]

                  ${
                    isScrolled
                      ? "w-32.5 min-[375px]:w-35"
                      : "w-33 min-[375px]:w-38.75"
                  }
                `}
              />
            </Link>

            {/* ==================================================
                DESKTOP NAVIGATION
            ================================================== */}

            <nav
              aria-label="Main navigation"
              className="
                hidden min-w-0 flex-1
                items-stretch justify-center
                self-stretch
                xl:flex
              "
            >
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={handleNavigation}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`
                      group relative flex
                      min-w-0 flex-1
                      flex-col items-center
                      justify-center gap-1.5
                      rounded-t-xl px-1
                      outline-none
                      transition-colors duration-300
                      focus-visible:ring-2
                      focus-visible:ring-inset
                      focus-visible:ring-[#ef8500]
                      xl:max-w-30
                      2xl:max-w-35
                      2xl:px-2

                      ${
                        active
                          ? "text-[#df7500]"
                          : "text-[#292929] hover:text-[#e67b00]"
                      }
                    `}
                  >
                    <span
                      aria-hidden="true"
                      className={`
                        pointer-events-none
                        absolute inset-x-1
                        bottom-2 top-2
                        rounded-xl
                        bg-linear-to-b
                        from-[#fff8ee]
                        to-transparent
                        transition-opacity duration-300

                        ${
                          active
                            ? "opacity-50"
                            : "opacity-0 group-hover:opacity-100"
                        }
                      `}
                    />

                    <Icon
                      size={20}
                      strokeWidth={active ? 2.2 : 1.8}
                      aria-hidden="true"
                      className="
                        relative z-10 shrink-0
                        transition-transform duration-300
                        group-hover:-translate-y-0.5
                        motion-reduce:transform-none
                      "
                    />

                    <span
                      className={`
                        relative z-10
                        whitespace-nowrap
                        text-[11px]
                        tracking-[0.01em]
                        2xl:text-[12px]

                        ${
                          active
                            ? "font-bold"
                            : "font-medium"
                        }
                      `}
                    >
                      {item.label}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`
                        absolute bottom-0 left-1/2
                        h-0.75 -translate-x-1/2
                        rounded-t-full
                        bg-linear-to-r
                        from-[#ff9d16]
                        via-[#ef8000]
                        to-[#e66800]
                        transition-all duration-300

                        ${
                          active
                            ? "w-[60%] opacity-100"
                            : "w-0 opacity-0 group-hover:w-[60%] group-hover:opacity-100"
                        }
                      `}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* ==================================================
                DESKTOP AUTHENTICATION — SIGN IN ONLY
            ================================================== */}

            <div
              className="
                hidden shrink-0
                items-center
                xl:flex
              "
            >
              {/* AUTHENTICATED CUSTOMER */}

              {isAuthenticated && customer && (
                <CustomerMenu customer={customer} />
              )}

              {/* GUEST SIGN IN BUTTON */}

              {showAuthButtons && (
                <button
                  type="button"
                  onClick={handleSignIn}
                  aria-label="Open Sign In popup"
                  aria-haspopup="dialog"
                  className={`
                    ${SIGN_IN_CLASS}
                    min-w-30
                    gap-2 px-5
                    text-[13px]
                    hover:-translate-y-0.5
                    2xl:h-12
                    2xl:min-w-35
                    2xl:px-6
                    2xl:text-[14px]
                  `}
                >
                  <UserRound
                    size={18}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="
                      shrink-0
                      text-[#ed7c00]
                      transition-transform duration-300
                      group-hover:scale-110
                      motion-reduce:transform-none
                    "
                  />

                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* ==================================================
                MOBILE AND TABLET HAMBURGER MENU
            ================================================== */}

            <div
              className="
                ml-auto flex shrink-0
                items-center
                xl:hidden
              "
            >
              <button
                ref={mobileMenuButtonRef}
                type="button"
                aria-label={
                  mobileOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
                aria-expanded={mobileOpen}
                aria-controls="vizha-mobile-navigation"
                onClick={toggleMobileMenu}
                className={`
                  ${MOBILE_CONTROL_CLASS}
                  rounded-xl

                  ${
                    mobileOpen
                      ? "border-[#f4d4ae] bg-[#fff0df] text-[#b96808]"
                      : "border-[#f0e5d9] bg-white text-[#242424] hover:bg-[#fff8ef]"
                  }
                `}
              >
                {mobileOpen ? (
                  <X
                    size={23}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                ) : (
                  <Menu
                    size={23}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </div>

          {/* ==================================================
              MOBILE NAVIGATION PANEL
          ================================================== */}

          <div
            id="vizha-mobile-navigation"
            hidden={!mobileOpen}
            className={`
              w-full min-w-0 max-w-full
              ${mobileOpen ? "block" : "hidden"}
              xl:hidden
            `}
          >
            {mobileOpen && (
              <div
                className="
                  min-w-0 max-w-full
                  max-h-[calc(100dvh-170px-env(safe-area-inset-bottom,0px))] md:max-h-[calc(100dvh-90px-env(safe-area-inset-bottom,0px))]
                  overflow-x-hidden overflow-y-auto
                  overscroll-contain
                  rounded-b-2xl
                  border-t border-[#f1e8dd]
                  bg-linear-to-b
                  from-white to-[#fffdf9]
                  px-3 pb-4 pt-3
                  sm:px-6 sm:pb-5
                  vizha-visible-scrollbar
                "
              >

                {/* MOBILE NAVIGATION HEADING */}

                <p
                  className="
                    mb-2 px-2
                    text-[12px]
                    font-semibold uppercase
                    tracking-[0.12em]
                    text-[#8a7967]
                  "
                >
                  Navigation
                </p>

                {/* MOBILE NAVIGATION LINKS */}

                <nav
                  aria-label="Mobile navigation"
                  className="
                    grid min-w-0
                    grid-cols-1 gap-1.5
                    sm:grid-cols-2
                  "
                >
                  {navigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={handleNavigation}
                        aria-current={
                          active ? "page" : undefined
                        }
                        className={`
                          ${item.href === "/" || item.href === "/events" ? "hidden md:flex" : "flex"}
                          group min-h-11 min-w-0
                          items-center gap-3
                          rounded-xl border
                          px-3 py-1.5
                          text-base outline-none
                          touch-manipulation
                          transition-colors duration-200
                          focus-visible:ring-2
                          focus-visible:ring-[#f58200]

                          ${
                            active
                              ? "border-[#f6dfc1] bg-[#fff1df] font-bold text-[#a85f08]"
                              : "border-transparent bg-[#faf8f5] font-medium text-[#333333] hover:border-[#f2dfc6] hover:bg-[#fff5e9]"
                          }
                        `}
                      >
                        <span
                          className={`
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg

                            ${
                              active
                                ? "bg-[#ffe2b9] text-[#b66b08]"
                                : "bg-white text-[#766858]"
                            }
                          `}
                        >
                          <Icon
                            size={20}
                            strokeWidth={
                              active ? 2.2 : 1.8
                            }
                            aria-hidden="true"
                          />
                        </span>

                        <span className="min-w-0 flex-1">
                          {item.label}
                        </span>

                        <ChevronRight
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className={`
                            shrink-0

                            ${
                              active
                                ? "text-[#c9790b]"
                                : "text-[#a99a88]"
                            }
                          `}
                        />
                      </Link>
                    );
                  })}
                </nav>

                {/* Mobile account access is handled by the dedicated Profile page. */}
                <Link
                  to="/mobile-profile"
                  onClick={handleNavigation}
                  className="mt-2 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-[#a85f08] hover:bg-[#fff1df] focus-visible:ring-2 focus-visible:ring-[#f58200] md:hidden"
                >
                  <UserRound size={20} aria-hidden="true" />
                  <span className="flex-1">Profile</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>

                {/* TABLET CUSTOMER ACCOUNT */}

                {isAuthenticated && customer && (
                  <div
                    className="
                      hidden md:block mt-4 min-w-0
                      border-t border-[#f0e7dc]
                      pt-4
                    "
                  >
                    <p
                      className="
                        mb-3 px-1
                        text-[12px]
                        font-semibold uppercase
                        tracking-[0.12em]
                        text-[#8a7967]
                      "
                    >
                      Your Account
                    </p>

                    <CustomerMenu
                      customer={customer}
                      mobile
                      onNavigate={handleNavigation}
                    />
                  </div>
                )}

                {/* ==================================================
                    MOBILE AUTHENTICATION — SIGN IN ONLY
                ================================================== */}

                {showAuthButtons && (
                  <div
                    className="
                      hidden md:block mt-4 w-full min-w-0
                      border-t border-[#f0e7dc]
                      pt-4
                    "
                  >
                    <button
                      type="button"
                      onClick={handleSignIn}
                      aria-label="Open Sign In popup"
                      aria-haspopup="dialog"
                      className={`
                        ${SIGN_IN_CLASS}
                        w-full min-h-12
                        gap-2 px-4
                        text-[15px] font-bold
                      `}
                    >
                      <UserRound
                        size={19}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="
                          shrink-0 text-[#c9790b]
                        "
                      />

                      <span>Sign In</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
