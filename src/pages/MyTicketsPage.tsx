import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  MapPin,
  Ticket,
  UsersRound,
  QrCode,
  Search,
  X,
  CheckCircle2,
  Eye,
  ShieldCheck,
} from "lucide-react";

import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";

import BookingQRCode from "../components/tickets/BookingQRCode";

import { useCustomerSession } from "../lib/customerSession";

import {
  useCustomerBookings,
  formatBookingMoney,
} from "../lib/customerBookings";

/* ==========================================================
   VIZHATICKETS — MY TICKETS
   Compact Premium Booking Management
========================================================== */

export default function MyTicketsPage() {
  const { customer } = useCustomerSession();

  const {
    bookings,
    totalBookings,
    totalTickets,
  } = useCustomerBookings(customer?.id);

  /* ==========================================================
     STATE
  ========================================================== */

  const [searchQuery, setSearchQuery] = useState("");

  const [selectedBookingId, setSelectedBookingId] =
    useState<(typeof bookings)[number]["id"] | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const selectedBooking =
    bookings.find(
      (booking) => booking.id === selectedBookingId
    ) ?? null;

  const isModalOpen = selectedBooking !== null;

  /* ==========================================================
     SEARCH BOOKINGS
  ========================================================== */

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBookings = bookings.filter((booking) => {
    if (!normalizedQuery) return true;

    const searchableContent = [
      booking.eventTitle,
      booking.eventVenue,
      booking.reference,
      booking.ticketTypeLabel,
      booking.eventDate,
    ]
      .join(" ")
      .toLowerCase();

    return searchableContent.includes(normalizedQuery);
  });

  /* ==========================================================
     QR MODAL CONTROLS
  ========================================================== */

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;

    const previouslyFocused =
      document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedBookingId(null);
      }

      // Keep keyboard focus inside the modal.
      if (event.key === "Tab" && modalRef.current) {
        const focusableElements =
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
          );

        const firstElement = focusableElements[0];

        const lastElement =
          focusableElements[focusableElements.length - 1];

        if (!firstElement || !lastElement) return;

        if (
          event.shiftKey &&
          document.activeElement === firstElement
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previouslyFocused?.focus();
    };
  }, [isModalOpen]);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf2] text-[#211b15]">

      <Header />

      <main className="mx-auto w-full max-w-300 flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">

        {/* ==========================================
            BREADCRUMBS
        ========================================== */}

        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 text-[12px]"
        >
          <Link
            to="/profile"
            className="text-[#8c7968] transition-colors hover:text-[#c9790b]"
          >
            My Account
          </Link>

          <ChevronRight
            size={14}
            className="text-[#baa994]"
          />

          <span className="font-bold text-[#bb741b]">
            My Tickets
          </span>
        </nav>

        {/* ==========================================
            PAGE HEADER
        ========================================== */}

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#c9790b]">
              VizhaTickets Customer
            </p>

            <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,2.8rem)] font-bold leading-tight">
              My{" "}
              <span className="text-[#c9790b]">
                Tickets
              </span>
            </h1>

            <p className="mt-2 text-[13px] leading-relaxed text-[#87786a]">
              Your bookings and digital tickets, all in one place.
            </p>
          </div>

          {/* BOOKING COUNTS */}

          <div className="flex flex-wrap items-center gap-2">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#f0dbb9] bg-[#fff2dc] px-4 py-2 text-[12px] font-bold text-[#a36b1d]">

              <Ticket size={15} />

              {totalTickets} Ticket
              {totalTickets === 1 ? "" : "s"}

            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#eadccb] bg-white px-4 py-2 text-[12px] font-bold text-[#796957]">

              <UsersRound size={15} />

              {totalBookings} Booking
              {totalBookings === 1 ? "" : "s"}

            </span>

          </div>
        </div>

        {/* ==========================================
            EMPTY STATE
        ========================================== */}

        {totalBookings === 0 ? (

          <section className="mt-7 flex min-h-80 flex-col items-center justify-center rounded-3xl border border-[#eee0cd] bg-white px-6 py-10 text-center shadow-sm">

            <div className="flex h-18 w-18 items-center justify-center rounded-[22px] bg-[#fff1dc] text-[#c9790b]">

              <Ticket size={34} />

            </div>

            <h2 className="mt-5 font-serif text-[24px] font-bold">
              No Tickets Yet
            </h2>

            <p className="mt-3 max-w-105 text-[13px] leading-relaxed text-[#897868]">
              After completing a demo checkout, your group
              booking and QR code will appear here automatically.
            </p>

            <Link
              to="/events"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#df810b] px-6 py-3 text-[12px] font-bold text-white transition-colors hover:bg-[#b96b08]"
            >
              Explore Events

              <ArrowRight size={16} />

            </Link>

          </section>

        ) : (

          <section className="mt-7">

            {/* ==========================================
                BOOKING TOOLBAR
            ========================================== */}

            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-[17px] font-extrabold">
                  Your Bookings
                </h2>

                <p className="mt-1 text-[12px] text-[#8a7a6b]">
                  {filteredBookings.length} booking
                  {filteredBookings.length === 1 ? "" : "s"} found
                </p>
              </div>

              {/* SEARCH FIELD */}

              <div className="relative w-full sm:max-w-85">

                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#c9790b]"
                />

                <input
                  type="search"
                  aria-label="Search bookings"
                  placeholder="Search your bookings..."
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  className="
                    h-11.25 w-full rounded-xl
                    border border-[#e9ddce]
                    bg-white pl-11 pr-10
                    text-[13px] text-[#211b15]
                    outline-none transition-all
                    placeholder:text-[#a3978b]
                    focus:border-[#d98a24]
                    focus:ring-2 focus:ring-[#d98a24]/10
                    [&::-webkit-search-cancel-button]:hidden
                  "
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#998a7a] transition hover:bg-[#fff1dc] hover:text-[#c9790b]"
                  >
                    <X size={16} />
                  </button>
                )}

              </div>
            </div>

            {/* ==========================================
                NO SEARCH RESULTS
            ========================================== */}

            {filteredBookings.length === 0 ? (

              <div className="rounded-[20px] border border-[#eee0cd] bg-white px-5 py-12 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff1dc] text-[#c9790b]">
                  <Search size={25} />
                </div>

                <h3 className="mt-4 text-[17px] font-bold">
                  No matching bookings
                </h3>

                <p className="mt-2 text-[13px] text-[#897868]">
                  Try searching with another event name or booking reference.
                </p>

                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 text-[13px] font-bold text-[#c9790b] hover:underline"
                >
                  Clear Search
                </button>

              </div>

            ) : (

              /* ==========================================
                 COMPACT BOOKING CARDS
              ========================================== */

              <div className="space-y-4">

                {filteredBookings.map((booking) => {

                  const confirmationUrl =
                    `/booking-success?booking=${encodeURIComponent(
                      booking.reference
                    )}`;

                  return (

                    <article
                      key={booking.id}
                      className="
                        group overflow-hidden
                        rounded-[20px]
                        border border-[#eee1d2]
                        bg-white
                        shadow-[0_5px_22px_rgba(86,48,16,0.045)]
                        transition-[border-color,box-shadow]
                        duration-300
                        hover:border-[#e2c49d]
                        hover:shadow-[0_8px_28px_rgba(86,48,16,0.09)]
                      "
                    >

                      {/* ==========================================
                          MAIN BOOKING CONTENT
                      ========================================== */}

                      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-5 sm:p-5">

                        {/* COMPACT EVENT IMAGE */}

                        <div className="
                          relative w-full shrink-0
                          overflow-hidden rounded-[14px]
                          border border-[#eee2d6]
                          bg-[#f1e5d6]
                          aspect-[2.15/1]
                          sm:aspect-auto
                          sm:h-36.25 sm:w-45
                          lg:w-50
                        ">

                          <img
                            src={booking.eventImage}
                            alt={booking.eventTitle}
                            loading="lazy"
                            className="
                              h-full w-full object-cover
                              transition-transform duration-500
                              motion-safe:group-hover:scale-[1.04]
                            "
                          />

                        </div>

                        {/* EVENT INFORMATION */}

                        <div className="min-w-0 flex-1">

                          {/* STATUS BADGES */}

                          <div className="flex flex-wrap items-center gap-2">

                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1dc] px-2.5 py-1 text-[10px] font-bold text-[#ac6c15]">

                              <UsersRound size={13} />

                              Group Booking

                            </span>

                            <span className="inline-flex items-center gap-1 rounded-full bg-[#f1f8ed] px-2.5 py-1 text-[10px] font-bold text-[#55844b]">

                              <CheckCircle2 size={12} />

                              Demo Confirmed

                            </span>

                          </div>

                          {/* EVENT TITLE */}

                          <h3 className="
                            mt-2.5 wrap-break-word
                            text-[19px] font-extrabold
                            leading-tight tracking-[-0.02em]
                            sm:text-[21px]
                          ">
                            {booking.eventTitle}
                          </h3>

                          {/* DATE AND TIME */}

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">

                            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#796b5d]">

                              <CalendarDays
                                size={15}
                                className="shrink-0 text-[#c9790b]"
                              />

                              {booking.eventDate}

                            </span>

                            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#796b5d]">

                              <Clock3
                                size={15}
                                className="shrink-0 text-[#c9790b]"
                              />

                              {booking.eventTime}

                            </span>

                          </div>

                          {/* EVENT VENUE */}

                          <p className="mt-2 flex items-start gap-1.5 text-[12px] text-[#796b5d]">

                            <MapPin
                              size={15}
                              className="mt-0.5 shrink-0 text-[#c9790b]"
                            />

                            <span>
                              {booking.eventVenue}
                            </span>

                          </p>

                          {/* TICKET CATEGORY */}

                          <div className="mt-3 flex flex-wrap items-center gap-2">

                            <span className="text-[11px] text-[#998878]">
                              Category:
                            </span>

                            <span className="rounded-md bg-[#faf5ec] px-2.5 py-1 text-[11px] font-bold text-[#9a641d]">

                              {booking.ticketTypeLabel}

                            </span>

                          </div>

                        </div>

                        {/* ==========================================
                            PRICE AND QUANTITY
                        ========================================== */}

                        <div className="
                          flex items-center justify-between gap-4
                          border-t border-[#f0e7dc] pt-3
                          sm:min-w-36.25
                          sm:flex-col sm:items-end
                          sm:justify-center
                          sm:border-l sm:border-t-0
                          sm:pl-5 sm:pt-0
                          lg:min-w-42.5
                        ">

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f0dfc3] bg-[#fff5e4] px-3 py-1.5 text-[11px] font-bold text-[#a36b1d]">

                            <Ticket size={14} />

                            {booking.quantity} Ticket
                            {booking.quantity === 1 ? "" : "s"}

                          </span>

                          <div className="text-right">

                            <p className="text-[11px] text-[#998878]">
                              Booking Total
                            </p>

                            <p className="mt-1 text-[19px] font-extrabold leading-tight tracking-tight text-[#c9790b] sm:text-[21px]">

                              {formatBookingMoney(
                                booking.currency,
                                booking.total
                              )}

                            </p>

                          </div>
                        </div>
                      </div>

                      {/* ==========================================
                          CARD FOOTER
                      ========================================== */}

                      <div className="
                        flex flex-col gap-3
                        border-t border-[#f0e7dc]
                        bg-[#fffcf8]
                        px-4 py-3
                        sm:flex-row sm:items-center
                        sm:justify-between sm:px-5
                      ">

                        {/* BOOKING REFERENCE */}

                        <div className="min-w-0">

                          <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#998878]">
                            Booking Reference
                          </p>

                          <p className="mt-1 break-all font-mono text-[11px] font-bold text-[#4b3c2d]">

                            {booking.reference}

                          </p>

                        </div>

                        {/* ACTION BUTTONS */}

                        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">

                          {/* FULL BOOKING */}

                          <Link
                            to={confirmationUrl}
                            className="
                              inline-flex min-h-10
                              items-center justify-center
                              gap-2 rounded-[10px]
                              border border-[#e8d9c5]
                              bg-white px-3
                              text-[11px] font-bold
                              text-[#79604a]
                              transition-all duration-200
                              hover:border-[#d98a24]
                              hover:bg-[#fff4e3]
                              hover:text-[#b36b0a]
                              sm:px-4 sm:text-[12px]
                            "
                          >

                            <Eye
                              size={16}
                              className="shrink-0"
                            />

                            View Details

                          </Link>

                          {/* OPEN QR MODAL */}

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedBookingId(booking.id)
                            }
                            className="
                              inline-flex min-h-10
                              cursor-pointer items-center
                              justify-center gap-2
                              rounded-[10px]
                              bg-linear-to-r
                              from-[#d4810c] to-[#ef9009]
                              px-3 text-[11px]
                              font-bold text-white
                              shadow-[0_4px_12px_rgba(209,122,11,0.15)]
                              transition-all duration-200
                              hover:from-[#b96b08]
                              hover:to-[#d98108]
                              active:scale-[0.98]
                              motion-reduce:transform-none
                              sm:px-4 sm:text-[12px]
                            "
                          >

                            <QrCode
                              size={17}
                              className="shrink-0"
                            />

                            Show QR Ticket

                          </button>

                        </div>
                      </div>

                    </article>

                  );
                })}

              </div>
            )}

            {/* ==========================================
                DEMO DISCLAIMER
            ========================================== */}

            <div className="
              mt-6 flex items-start gap-3
              rounded-[14px]
              border border-[#f1dfc0]
              bg-[#fff6e6] px-4 py-3
            ">

              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[#b8802c]"
              />

              <div>

                <p className="text-[12px] font-bold text-[#8c652c]">
                  Demo Booking Information
                </p>

                <p className="mt-1 text-[11px] leading-relaxed text-[#826947]">
                  These are demo group-booking QR codes.
                  They contain booking summaries but cannot
                  be used for actual venue admission.
                </p>

              </div>
            </div>

          </section>

        )}

      </main>

      <Footer />

      {/* ======================================================
          QR TICKET MODAL

          Rendered outside the page layout using a portal.
          Only the selected booking QR is displayed.
      ====================================================== */}

      {selectedBooking &&
        createPortal(

          <div
            className="
              fixed inset-0 z-9999
              flex items-center justify-center
              bg-[#17120c]/60
              p-3 backdrop-blur-sm
              sm:p-6
            "
            onClick={() => setSelectedBookingId(null)}
          >

            {/* MODAL CONTAINER */}

            <div
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="qr-ticket-modal-title"
              onClick={(event) => event.stopPropagation()}
              className="
                flex w-full max-w-115
                max-h-[calc(100dvh-24px)]
                flex-col overflow-hidden
                rounded-[22px]
                border border-[#eadccb]
                bg-white
                shadow-[0_25px_90px_rgba(0,0,0,0.25)]
                sm:max-h-[90dvh]
              "
            >

              {/* ==========================================
                  MODAL HEADER
              ========================================== */}

              <div className="
                flex shrink-0 items-center
                justify-between gap-3
                border-b border-[#eee4d8]
                bg-[#fffcf7]
                px-5 py-4
              ">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl
                    bg-[#fff0d8]
                    text-[#c9790b]
                  ">

                    <QrCode size={21} />

                  </div>

                  <div className="min-w-0">

                    <h2
                      id="qr-ticket-modal-title"
                      className="text-[16px] font-extrabold"
                    >
                      Your Digital Ticket
                    </h2>

                    <p className="mt-0.5 text-[11px] text-[#8c7968]">
                      One QR for your entire booking
                    </p>

                  </div>

                </div>

                {/* CLOSE BUTTON */}

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setSelectedBookingId(null)}
                  aria-label="Close QR ticket"
                  className="
                    flex h-9 w-9 shrink-0
                    cursor-pointer items-center
                    justify-center rounded-full
                    border border-[#eee2d3]
                    bg-white text-[#8c7968]
                    transition-all duration-200
                    hover:border-[#e7c59c]
                    hover:bg-[#fff1dc]
                    hover:text-[#c9790b]
                  "
                >

                  <X size={19} />

                </button>

              </div>

              {/* ==========================================
                  SCROLLABLE QR CONTENT
              ========================================== */}

              <div className="
                min-h-0 flex-1
                overflow-y-auto
                overscroll-contain
                bg-[#fffaf3]
                p-3 sm:p-4
              ">

                <BookingQRCode
                  booking={selectedBooking}
                  compact
                />

              </div>

              {/* ==========================================
                  MODAL FOOTER
              ========================================== */}

              <div className="
                grid shrink-0 grid-cols-2
                gap-2 border-t border-[#eee4d8]
                bg-white px-4 py-3
              ">

                <button
                  type="button"
                  onClick={() => setSelectedBookingId(null)}
                  className="
                    inline-flex min-h-10.5
                    cursor-pointer items-center
                    justify-center rounded-xl
                    border border-[#e8d9c5]
                    bg-white px-4
                    text-[12px] font-bold
                    text-[#79604a]
                    transition-colors
                    hover:bg-[#fff4e3]
                  "
                >

                  Close

                </button>

                <Link
                  to={`/booking-success?booking=${encodeURIComponent(
                    selectedBooking.reference
                  )}`}
                  onClick={() => setSelectedBookingId(null)}
                  className="
                    inline-flex min-h-10.5
                    items-center justify-center
                    gap-2 rounded-xl
                    bg-[#d4810c] px-3
                    text-[12px] font-bold text-white
                    transition-colors
                    hover:bg-[#b96b08]
                  "
                >

                  Full Booking

                  <ArrowRight size={15} />

                </Link>

              </div>

            </div>

          </div>,

          document.body
        )}

    </div>
  );
}