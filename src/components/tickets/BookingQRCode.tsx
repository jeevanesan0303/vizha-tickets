import { QRCodeSVG } from "qrcode.react";

import {
  Armchair,
  CalendarDays,
  ChevronDown,
  Clock3,
  MapPin,
  ShieldAlert,
  Ticket,
  UsersRound,
} from "lucide-react";

import type {
  CustomerBooking,
} from "../../lib/customerBookings";

/* ==========================================================
   VIZHATICKETS — PREMIUM GROUP BOOKING QR

   - One QR per booking
   - Compact customer ticket popup
   - General admission support
   - Zone / area selection support
   - Reserved seat support
   - Expandable ticket references
   - Responsive QR code
   - Backward compatibility
   - Existing QR payload preserved

   IMPORTANT:
   Demo QR only. Not valid for actual venue admission.
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

type BookingMode = "general" | "zone" | "seat";

interface BookingSeatDetails {
  id: string;
  row: string;
  label: string;
  tierId: string;
  tierName: string;
  price: number;
}

interface BookingSelectionDetails {
  bookingMode?: BookingMode;

  zoneId?: string;
  zoneName?: string;

  selectedSeatIds?: string[];
  selectedSeats?: BookingSeatDetails[];
}

type ExtendedCustomerBooking =
  CustomerBooking & BookingSelectionDetails;

interface BookingQRCodeProps {
  booking: ExtendedCustomerBooking;
  compact?: boolean;
}

/* ==========================================================
   HELPERS
========================================================== */

function formatMoney(
  currency: string,
  value: number
): string {
  return `${currency} ${value.toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;
}

/* ==========================================================
   RESOLVE BOOKING MODE
========================================================== */

function getBookingMode(
  booking: ExtendedCustomerBooking
): BookingMode {
  if (
    booking.bookingMode === "general" ||
    booking.bookingMode === "zone" ||
    booking.bookingMode === "seat"
  ) {
    return booking.bookingMode;
  }

  if (
    booking.selectedSeatIds?.length ||
    booking.selectedSeats?.length
  ) {
    return "seat";
  }

  if (booking.zoneId || booking.zoneName) {
    return "zone";
  }

  return "general";
}

/* ==========================================================
   GET SELECTED SEAT LABELS
========================================================== */

function getSelectedSeatLabels(
  booking: ExtendedCustomerBooking
): string[] {
  if (booking.selectedSeats?.length) {
    return booking.selectedSeats.map(
      (seat) => seat.label || seat.id
    );
  }

  if (booking.selectedSeatIds?.length) {
    return booking.selectedSeatIds;
  }

  return booking.tickets
    .map((ticket) => {
      const extendedTicket = ticket as typeof ticket & {
        seatId?: string;
      };

      return extendedTicket.seatId;
    })
    .filter(
      (seatId): seatId is string =>
        typeof seatId === "string" &&
        seatId.length > 0
    );
}

/* ==========================================================
   GET INDIVIDUAL TICKET SEAT
========================================================== */

function getTicketSeat(
  booking: ExtendedCustomerBooking,
  ticketIndex: number
): string | undefined {
  const ticket = booking.tickets[ticketIndex];

  const ticketWithSeat = ticket as
    | (typeof ticket & {
        seatId?: string;
      })
    | undefined;

  if (ticketWithSeat?.seatId) {
    return ticketWithSeat.seatId;
  }

  return getSelectedSeatLabels(booking)[ticketIndex];
}

/* ==========================================================
   GET INDIVIDUAL TICKET CATEGORY
========================================================== */

function getTicketCategory(
  booking: ExtendedCustomerBooking,
  ticketIndex: number
): string {
  const ticket = booking.tickets[ticketIndex];

  const ticketWithTier = ticket as
    | (typeof ticket & {
        tierId?: string;
      })
    | undefined;

  const tierId = ticketWithTier?.tierId;

  if (tierId && booking.selectedSeats?.length) {
    const seatId = getTicketSeat(
      booking,
      ticketIndex
    );

    const selectedSeat = booking.selectedSeats.find(
      (seat) => seat.id === seatId
    );

    if (selectedSeat?.tierName) {
      return selectedSeat.tierName;
    }
  }

  return booking.ticketTypeLabel;
}

/* ==========================================================
   BUILD GROUP QR CONTENT

   Existing QR content format preserved.
   One QR contains the complete group booking.
========================================================== */

export function buildBookingQRText(
  booking: ExtendedCustomerBooking
): string {
  const bookingMode = getBookingMode(booking);

  const lines: string[] = [
    "VIZHATICKETS - DEMO GROUP BOOKING",
    "NOT VALID FOR ENTRY",
    "",
    `Booking: ${booking.reference}`,
    `Event: ${booking.eventTitle}`,
    `Date: ${booking.eventDate}`,
    `Time: ${booking.eventTime}`,
    `Venue: ${booking.eventVenue}`,
    `Mode: ${bookingMode.toUpperCase()}`,
    `Category: ${booking.ticketTypeLabel}`,
    `Total Tickets: ${booking.quantity}`,
  ];

  /* ZONE DETAILS */

  if (bookingMode === "zone") {
    lines.push(
      `Selected Area: ${
        booking.zoneName ||
        booking.zoneId ||
        booking.ticketTypeLabel
      }`
    );
  }

  /* SEAT DETAILS */

  if (bookingMode === "seat") {
    const seats = getSelectedSeatLabels(booking);

    lines.push(
      `Selected Seats: ${
        seats.length > 0
          ? seats.join(", ")
          : "Not specified"
      }`
    );
  }

  /* INDIVIDUAL TICKET REFERENCES */

  lines.push("");
  lines.push("INCLUDED TICKETS:");

  booking.tickets.forEach((ticket, index) => {
    const ticketNumber = index + 1;

    const seat = getTicketSeat(
      booking,
      index
    );

    if (bookingMode === "seat") {
      const category = getTicketCategory(
        booking,
        index
      );

      lines.push(
        `${ticketNumber}. ${ticket.reference}` +
          (seat ? ` | Seat ${seat}` : "") +
          ` | ${category}`
      );
    } else {
      lines.push(
        `${ticketNumber}. ${ticket.reference}`
      );
    }
  });

  /* DEMO PAYMENT INFORMATION */

  lines.push("");

  lines.push(
    `Demo Total: ${formatMoney(
      booking.currency,
      booking.total
    )}`
  );

  lines.push("Payment: DEMO - NOT CHARGED");
  lines.push("Status: DEMO ONLY");
  lines.push("No admission verification performed.");

  return lines.join("\n");
}

/* ==========================================================
   BOOKING QR COMPONENT
========================================================== */

export default function BookingQRCode({
  booking,
  compact = false,
}: BookingQRCodeProps) {

  /* ========================================================
     BOOKING INFORMATION
  ======================================================== */

  const bookingMode = getBookingMode(booking);

  const selectedSeatLabels =
    getSelectedSeatLabels(booking);

  const qrValue = buildBookingQRText(booking);

  const totalTickets = booking.quantity;

  const zoneLabel =
    booking.zoneName ||
    booking.zoneId ||
    booking.ticketTypeLabel;

  const hasSeats =
    bookingMode === "seat" &&
    selectedSeatLabels.length > 0;

  const bookingModeLabel =
    bookingMode === "general"
      ? "General Admission"
      : bookingMode === "zone"
        ? "Area / Zone Selection"
        : "Reserved Seat Selection";

  const ticketQuantityLabel =
    `${totalTickets} ${
      totalTickets === 1 ? "Ticket" : "Tickets"
    }`;

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      className={`
        w-full min-w-0 overflow-hidden
        rounded-[18px]
        border border-[#eadbc7]
        bg-white
        ${
          compact
            ? "shadow-sm"
            : "shadow-[0_10px_30px_rgba(66,37,12,0.07)]"
        }
      `}
    >

      {/* ==================================================
          TICKET HEADER
      ================================================== */}

      <div
        className={`
          border-b border-[#eee3d5]
          bg-[#fffbf5] text-center
          ${compact ? "px-4 py-3" : "px-5 py-5"}
        `}
      >

        <div className="flex items-center justify-center gap-2 text-[#c9790b]">

          <Ticket
            size={compact ? 16 : 20}
            aria-hidden="true"
          />

          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em]">
            Group Booking QR
          </span>

        </div>

        <h3
          className={`
            mt-1.5 font-serif font-bold
            leading-tight text-[#211b15]
            ${compact ? "text-[19px]" : "text-[23px]"}
          `}
        >
          One QR. All Your Tickets.
        </h3>

        <p className="mt-1 text-[11px] text-[#89786a]">

          {ticketQuantityLabel} included in this booking

        </p>

      </div>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <div
        className={
          compact
            ? "p-3 sm:p-4"
            : "p-5 sm:p-6"
        }
      >

        {/* ==================================================
            QR CODE — MAIN FOCUS
        ================================================== */}

        <div className="flex justify-center">

          <div
            className={`
              w-full rounded-[14px]
              border border-[#eee2d5]
              bg-white p-2
              ${
                compact
                  ? "max-w-68"
                  : "max-w-78"
              }
            `}
          >

            <QRCodeSVG
              value={qrValue}
              size={compact ? 256 : 296}
              level="M"
              marginSize={4}
              bgColor="#FFFFFF"
              fgColor="#201915"
              title={`Demo group booking QR ${booking.reference}`}
              className="block h-auto w-full"
            />

          </div>

        </div>

        {/* SCAN INFORMATION */}

        <p className="mt-2 text-center text-[11px] leading-relaxed text-[#968270]">

          Scan to read your demo booking details.

        </p>

        {/* ==================================================
            BOOKING REFERENCE + TICKET QUANTITY
        ================================================== */}

        <div className="
          mt-3 flex flex-wrap
          items-center justify-between
          gap-3 rounded-xl
          border border-[#eee3d5]
          bg-[#fffbf5] px-3 py-2.5
        ">

          <div className="min-w-0 flex-1">

            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#998675]">

              Booking Reference

            </p>

            <p className="mt-1 break-all font-mono text-[12px] font-extrabold text-[#30251b]">

              {booking.reference}

            </p>

          </div>

          <span className="
            inline-flex shrink-0
            items-center gap-1.5
            rounded-full bg-[#fff0d8]
            px-3 py-1.5
            text-[11px] font-bold
            text-[#a96914]
          ">

            <UsersRound
              size={15}
              aria-hidden="true"
            />

            {ticketQuantityLabel}

          </span>

        </div>

        {/* ==================================================
            COMPACT EVENT INFORMATION
        ================================================== */}

        <div className="mt-4">

          <h4
            className={`
              wrap-break-word font-extrabold
              leading-tight text-[#292019]
              ${compact ? "text-[15px]" : "text-[18px]"}
            `}
          >

            {booking.eventTitle}

          </h4>

          {/* DATE AND TIME IN ONE ROW */}

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">

            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#877768]">

              <CalendarDays
                size={14}
                className="shrink-0 text-[#c9790b]"
                aria-hidden="true"
              />

              {booking.eventDate}

            </span>

            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#877768]">

              <Clock3
                size={14}
                className="shrink-0 text-[#c9790b]"
                aria-hidden="true"
              />

              {booking.eventTime}

            </span>

          </div>

          {/* EVENT VENUE */}

          <p className="mt-2 flex items-start gap-1.5 text-[11px] text-[#877768]">

            <MapPin
              size={14}
              className="mt-0.5 shrink-0 text-[#c9790b]"
              aria-hidden="true"
            />

            <span className="min-w-0 wrap-break-word">

              {booking.eventVenue}

            </span>

          </p>

        </div>

        {/* ==================================================
            BOOKING TYPE + CATEGORY
        ================================================== */}

        <div className="
          mt-3 grid grid-cols-2 gap-3
          border-t border-[#f0e6db] pt-3
        ">

          <div className="min-w-0">

            <p className="text-[9px] font-bold uppercase tracking-wide text-[#978575]">

              Booking Type

            </p>

            <p className="mt-1 wrap-break-word text-[11px] font-bold leading-relaxed text-[#38291e]">

              {bookingModeLabel}

            </p>

          </div>

          <div className="min-w-0">

            <p className="text-[9px] font-bold uppercase tracking-wide text-[#978575]">

              Ticket Category

            </p>

            <p className="mt-1 wrap-break-word text-[11px] font-bold leading-relaxed text-[#38291e]">

              {booking.ticketTypeLabel}

            </p>

          </div>

        </div>

        {/* ==================================================
            SELECTED EVENT AREA
        ================================================== */}

        {bookingMode === "zone" && (

          <div className="
            mt-3 flex items-center gap-2.5
            rounded-[11px]
            border border-[#efddbe]
            bg-[#fff8ec] p-2.5
          ">

            <div className="
              flex h-8 w-8 shrink-0
              items-center justify-center
              rounded-lg bg-[#ffeccc]
              text-[#b6761b]
            ">

              <MapPin
                size={17}
                aria-hidden="true"
              />

            </div>

            <div className="min-w-0 flex-1">

              <p className="text-[9px] font-bold uppercase tracking-wide text-[#a18256]">

                Selected Event Area

              </p>

              <p className="mt-0.5 wrap-break-word text-[12px] font-extrabold text-[#412d18]">

                {zoneLabel}

              </p>

            </div>

          </div>

        )}

        {/* ==================================================
            RESERVED SEATS
        ================================================== */}

        {bookingMode === "seat" && (

          <div className="
            mt-3 rounded-[11px]
            border border-[#efddbe]
            bg-[#fff8ec] p-2.5
          ">

            <div className="flex items-start gap-2.5">

              <div className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg bg-[#ffeccc]
                text-[#b6761b]
              ">

                <Armchair
                  size={17}
                  aria-hidden="true"
                />

              </div>

              <div className="min-w-0 flex-1">

                <p className="text-[9px] font-bold uppercase tracking-wide text-[#a18256]">

                  Reserved Seats

                </p>

                <p className="mt-0.5 text-[12px] font-extrabold text-[#412d18]">

                  {hasSeats
                    ? `${selectedSeatLabels.length} Selected ${
                        selectedSeatLabels.length === 1
                          ? "Seat"
                          : "Seats"
                      }`
                    : "No Seat Details"}

                </p>

                {hasSeats && (

                  <div className="mt-2 flex flex-wrap gap-1.5">

                    {selectedSeatLabels.map(
                      (label, index) => (

                        <span
                          key={`${label}-${index}`}
                          className="
                            max-w-full break-all
                            rounded-md
                            border border-[#e8cfaa]
                            bg-white px-2.5 py-1
                            font-mono text-[11px]
                            font-bold text-[#a36b1c]
                          "
                        >

                          {label}

                        </span>

                      )
                    )}

                  </div>

                )}

              </div>

            </div>

          </div>

        )}

        {/* ==================================================
            EXPANDABLE TICKET REFERENCES

            Compact mode:
            Collapsed by default.

            Full mode:
            Expanded by default.
        ================================================== */}

        <details
          key={`${booking.id}-${compact ? "compact" : "full"}`}
          open={!compact}
          className="
            group/tickets mt-3
            overflow-hidden rounded-[11px]
            border border-[#eee3d5]
            bg-[#fffcf8]
          "
        >

          {/* ACCORDION HEADER */}

          <summary className="
            flex cursor-pointer
            list-none items-center
            justify-between gap-2
            px-3 py-3
            transition-colors
            hover:bg-[#fff3e2]
            focus-visible:outline-2
            focus-visible:-outline-offset-2
            focus-visible:outline-[#c9790b]
            [&::-webkit-details-marker]:hidden
          ">

            <div className="flex min-w-0 items-center gap-2">

              <Ticket
                size={16}
                className="shrink-0 text-[#c9790b]"
                aria-hidden="true"
              />

              <span className="text-[11px] font-bold text-[#3c2d1f]">

                Included Ticket References

              </span>

            </div>

            <div className="flex shrink-0 items-center gap-2">

              <span className="
                rounded-full bg-[#fff0da]
                px-2 py-1 text-[10px]
                font-bold text-[#a96d18]
              ">

                {booking.tickets.length}

              </span>

              <ChevronDown
                size={16}
                aria-hidden="true"
                className="
                  text-[#a96d18]
                  transition-transform duration-200
                  group-open/tickets:rotate-180
                  motion-reduce:transition-none
                "
              />

            </div>

          </summary>

          {/* ACCORDION CONTENT */}

          <div className="border-t border-[#eee3d5] px-3 pb-3 pt-2">

            <p className="mb-2 text-[10px] leading-relaxed text-[#927e6b]">

              All ticket references are included in your single group QR code.

            </p>

            <div className="divide-y divide-[#eee5d9]">

              {booking.tickets.map((ticket, index) => {

                const seat = getTicketSeat(
                  booking,
                  index
                );

                const category = getTicketCategory(
                  booking,
                  index
                );

                return (

                  <div
                    key={ticket.id}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >

                    <div className="min-w-0 flex-1">

                      <p className="text-[10px] font-bold text-[#968576]">

                        Ticket {index + 1}

                      </p>

                      <p className="mt-1 break-all font-mono text-[11px] font-semibold text-[#3c2d1f]">

                        {ticket.reference}

                      </p>

                      {bookingMode === "seat" && (

                        <p className="mt-1 wrap-break-word text-[10px] text-[#99836e]">

                          {category}

                        </p>

                      )}

                    </div>

                    {bookingMode === "seat" && seat && (

                      <span className="
                        max-w-[40%] break-all
                        rounded-md bg-[#fff0da]
                        px-2 py-1 text-[10px]
                        font-bold text-[#a36c1b]
                      ">

                        {seat}

                      </span>

                    )}

                  </div>

                );

              })}

            </div>

          </div>

        </details>

        {/* ==================================================
            COMPACT BOOKING TOTAL
        ================================================== */}

        <div className="
          mt-3 flex flex-wrap
          items-center justify-between
          gap-2 rounded-[11px]
          border border-[#eee0cc]
          bg-[#fffbf5] px-3 py-2.5
        ">

          <div>

            <p className="text-[9px] font-bold uppercase tracking-wide text-[#988675]">

              Demo Booking Total

            </p>

            <p className="mt-1 text-[10px] text-[#94816d]">

              No actual payment collected

            </p>

          </div>

          <p className="wrap-break-word text-[17px] font-extrabold tracking-tight text-[#c9790b]">

            {formatMoney(
              booking.currency,
              booking.total
            )}

          </p>

        </div>

        {/* ==================================================
            DEMO DISCLAIMER
        ================================================== */}

        <div className="
          mt-3 flex items-start gap-2
          rounded-[10px]
          border border-[#f0d9af]
          bg-[#fff5e5] p-2.5
        ">

          <ShieldAlert
            size={16}
            className="mt-0.5 shrink-0 text-[#aa731b]"
            aria-hidden="true"
          />

          <div className="min-w-0">

            <p className="text-[11px] font-bold text-[#7d5b29]">

              Demo QR — Not Valid for Entry

            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-[#816844]">

              {compact
                ? "Demo booking only. No real payment or admission verification."
                : "This QR contains the booking details, selected area or seats, and individual ticket references. It is not a verified admission credential. No real payment or entrance verification has occurred."}

            </p>

          </div>

        </div>

      </div>

    </section>
  );
}