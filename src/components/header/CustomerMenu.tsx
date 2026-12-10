
import { useEffect, useRef } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ChevronDown,
  LogOut,
  Ticket,
  UserRound,
} from "lucide-react";

import {
  logoutCustomer,
  type Customer,
} from "../../lib/customerSession";

/* ==========================================================
   VIZHATICKETS — RESPONSIVE CUSTOMER MENU
   ========================================================== */

interface CustomerMenuProps {
  customer: Customer;
  mobile?: boolean;
  onNavigate?: () => void;
}

const customerLinks = [
  {
    label: "My Profile",
    description: "Account details",
    href: "/profile",
    icon: UserRound,
  },
  {
    label: "My Tickets",
    description: "Your event tickets",
    href: "/my-tickets",
    icon: Ticket,
  },
] as const;

export default function CustomerMenu({
  customer,
  mobile = false,
  onNavigate,
}: CustomerMenuProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuRef = useRef<HTMLDetailsElement>(null);

  const customerName =
    customer.name?.trim() || "Customer";

  const customerEmail =
    customer.email?.trim() || "";

  const initial =
    customerName.charAt(0).toUpperCase();

  /* CLOSE MENU */

  const closeMenu = () => {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  };

  const handleMenuNavigation = () => {
    closeMenu();
    onNavigate?.();
  };

  /* LOGOUT */

  const handleLogout = () => {
    try {
      logoutCustomer();

      closeMenu();
      onNavigate?.();

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "VizhaTickets logout error:",
        error
      );
    }
  };

  /* OUTSIDE CLICK AND ESCAPE */

  useEffect(() => {
    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      const target = event.target;

      if (
        target instanceof Node &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        menuRef.current.open = false;
      }
    };

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (
        event.key === "Escape" &&
        menuRef.current?.open
      ) {
        event.preventDefault();
        event.stopPropagation();

        menuRef.current.open = false;

        menuRef.current
          .querySelector<HTMLElement>("summary")
          ?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  /* CLOSE AFTER NAVIGATION */

  useEffect(() => {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  }, [location.pathname, location.search]);

  /* ACTIVE ROUTE */

  const isActiveLink = (href: string) => {
    return (
      location.pathname === href ||
      location.pathname.startsWith(`${href}/`)
    );
  };

  return (
    <details
      ref={menuRef}
      className={`
        group relative min-w-0
        ${mobile ? "w-full" : ""}
      `}
    >
      {/* CUSTOMER PROFILE TRIGGER */}

      <summary
        aria-label={`Customer account menu for ${customerName}`}
        className={`
          flex min-w-0 cursor-pointer
          list-none items-center
          border border-[#efd9bc]
          bg-white shadow-sm
          outline-none
          touch-manipulation

          transition-all duration-300

          hover:border-[#e99a30]
          hover:bg-[#fff9ef]
          hover:shadow-md

          focus-visible:ring-2
          focus-visible:ring-[#e98912]
          focus-visible:ring-offset-2

          group-open:border-[#eda43e]
          group-open:bg-[#fff8ed]

          [&::-webkit-details-marker]:hidden

          ${
            mobile
              ? "min-h-16 w-full gap-3 rounded-2xl px-3 py-2.5"
              : "min-h-11 gap-2 rounded-full px-2 py-1.5"
          }
        `}
      >
        {/* AVATAR */}

        <span
          aria-hidden="true"
          className={`
            flex shrink-0
            items-center justify-center
            rounded-full

            bg-linear-to-br
            from-[#ffedc8]
            to-[#ffda9a]

            font-extrabold
            text-[#a65a09]
            shadow-inner

            ${
              mobile
                ? "h-11 w-11 text-lg"
                : "h-9 w-9 text-sm"
            }
          `}
        >
          {initial}
        </span>

        {/* CUSTOMER NAME */}

        <span
          className={`
            min-w-0 text-left
            ${mobile ? "flex-1" : "max-w-33.75"}
          `}
        >
          <span
            className={`
              block truncate font-bold
              text-[#292019]
              ${mobile ? "text-[15px]" : "text-xs"}
            `}
          >
            {customerName}
          </span>

          <span
            className={`
              mt-0.5 block
              text-[#806344]
              ${
                mobile
                  ? "text-[13px]"
                  : "text-[10px]"
              }
            `}
          >
            Customer Account
          </span>
        </span>

        <ChevronDown
          size={mobile ? 20 : 16}
          strokeWidth={2}
          aria-hidden="true"
          className="
            shrink-0
            text-[#aa740f]
            transition-transform duration-200
            group-open:rotate-180
            motion-reduce:transition-none
          "
        />
      </summary>

      {/* CUSTOMER DROPDOWN PANEL */}

      <div
        className={`
          z-100 min-w-0
          rounded-2xl
          border border-[#f0dfc7]
          bg-white

          ${
            mobile
              ? "relative mt-2 w-full p-2 shadow-sm"
              : "absolute right-0 top-[calc(100%+10px)] w-65 max-w-[calc(100vw-32px)] p-2 shadow-[0_16px_36px_rgba(57,32,8,0.18)]"
          }
        `}
      >
        {/* CUSTOMER INFORMATION */}

        <div
          className="
            min-w-0
            border-b border-[#f4e8db]
            px-3 pb-3 pt-2.5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className={`
                flex shrink-0
                items-center justify-center
                rounded-xl
                bg-[#fff1dc]
                font-extrabold
                text-[#b76b0d]

                ${
                  mobile
                    ? "h-11 w-11 text-lg"
                    : "h-10 w-10"
                }
              `}
            >
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`
                  font-bold text-[#292019]
                  ${
                    mobile
                      ? "wrap-break-word text-[15px]"
                      : "truncate text-[12px]"
                  }
                `}
              >
                {customerName}
              </p>

              <p
                className={`
                  mt-0.5 font-medium
                  text-[#98651b]
                  ${
                    mobile
                      ? "text-[13px]"
                      : "text-[10px]"
                  }
                `}
              >
                Customer Account
              </p>
            </div>
          </div>

          {customerEmail && (
            <p
              className={`
                mt-3 min-w-0
                wrap-anywhere
                leading-relaxed
                text-[#75685d]

                ${
                  mobile
                    ? "text-[14px]"
                    : "text-[11px]"
                }
              `}
            >
              {customerEmail}
            </p>
          )}
        </div>

        {/* CUSTOMER NAVIGATION */}

        <nav
          aria-label="Customer account navigation"
          className="mt-1 space-y-1"
        >
          {customerLinks.map((item) => {
            const Icon = item.icon;

            const active = isActiveLink(
              item.href
            );

            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={handleMenuNavigation}
                aria-current={
                  active ? "page" : undefined
                }
                className={`
                  group/link flex
                  w-full min-w-0
                  items-center gap-3
                  rounded-xl px-3 py-2.5

                  outline-none
                  touch-manipulation
                  transition-colors duration-200

                  focus-visible:ring-2
                  focus-visible:ring-[#ef8b16]

                  ${
                    mobile
                      ? "min-h-15"
                      : "min-h-11"
                  }

                  ${
                    active
                      ? "bg-[#fff1df] text-[#a85f08]"
                      : "text-[#4c4037] hover:bg-[#fff7ed] hover:text-[#d8780b]"
                  }
                `}
              >
                <span
                  className={`
                    flex shrink-0
                    items-center justify-center
                    rounded-lg
                    transition-colors duration-200

                    ${
                      mobile
                        ? "h-10 w-10"
                        : "h-8 w-8"
                    }

                    ${
                      active
                        ? "bg-[#ffe1b4] text-[#bd6d0e]"
                        : "bg-[#fff7ed] text-[#b98540] group-hover/link:bg-[#ffe8c7] group-hover/link:text-[#c8750b]"
                    }
                  `}
                >
                  <Icon
                    size={mobile ? 21 : 17}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`
                      block
                      ${
                        mobile
                          ? "text-base"
                          : "text-[12px]"
                      }
                      ${
                        active
                          ? "font-bold"
                          : "font-semibold"
                      }
                    `}
                  >
                    {item.label}
                  </span>

                  <span
                    className={`
                      mt-0.5 block
                      leading-relaxed
                      text-[#817467]

                      ${
                        mobile
                          ? "text-[13px]"
                          : "text-[10px]"
                      }
                    `}
                  >
                    {item.description}
                  </span>
                </span>

                {active && (
                  <span
                    aria-hidden="true"
                    className="
                      h-2 w-2 shrink-0
                      rounded-full
                      bg-[#e98c13]
                    "
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="my-2 border-t border-[#f3e7dc]" />

        {/* LOGOUT BUTTON */}

        <button
          type="button"
          onClick={handleLogout}
          className={`
            group/logout flex
            w-full min-w-0
            cursor-pointer
            items-center gap-3
            rounded-xl px-3 py-2.5

            text-left font-bold
            text-[#b23727]

            outline-none
            touch-manipulation
            transition-colors duration-200

            hover:bg-[#fff2f0]
            hover:text-[#962619]

            focus-visible:ring-2
            focus-visible:ring-[#d8584b]

            ${
              mobile
                ? "min-h-14 text-[15px]"
                : "min-h-11 text-[12px]"
            }
          `}
        >
          <span
            className={`
              flex shrink-0
              items-center justify-center
              rounded-lg bg-[#fff1ef]

              transition-colors duration-200
              group-hover/logout:bg-[#ffe3df]

              ${
                mobile
                  ? "h-10 w-10"
                  : "h-8 w-8"
              }
            `}
          >
            <LogOut
              size={mobile ? 20 : 17}
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </span>

          <span>Log Out</span>
        </button>
      </div>
    </details>
  );
}
