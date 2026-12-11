import { useState, type CSSProperties } from "react";

import {
  Armchair,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ticket,
  UsersRound,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import {
  calculateSelectedSeats,
  getEventBookingMode,
  getEventStadiumConfig,
  getEventBookingZones,
  getEventSeat,
  getEventSeatingConfig,
  getEventTicketTier,
  getEventTicketTiers,
  getSeatTicketPrice,
  getZoneTicketPrice,
  isEventSeatAvailable,
  type EventDetails,
  type EventBookingZone,
} from "../../data/events";

/* ==========================================================
   VIZHATICKETS — INTERACTIVE VENUE MAP

   React + Vite + TypeScript + Tailwind CSS

   FEATURES:
   - Dynamic booking mode per event
   - Concert area map
   - Stadium stand map
   - Theatre individual seat map
   - General admission
   - Zoom in / zoom out / reset
   - Interactive section selection
   - Seat selection with prices
   - Sold-out and unavailable states
   - Ticket quantity selection
   - Live price calculations
   - Responsive layout
   - Checkout state integration

   IMPORTANT:
   The venue geometry is illustrative.
   Actual seating positions and availability must
   be provided by the organizer and later managed
   by a backend.

   ========================================================== */

interface InteractiveVenueMapProps {
  event: EventDetails;

  selectedZoneId?: string | null;
  onZoneChange?: (zoneId: string) => void;

  selectedSeatIds?: string[];
  onSeatsChange?: (seatIds: string[]) => void;

  selectedTierId?: string;
  onTierChange?: (tierId: string) => void;

  quantity?: number;
  onQuantityChange?: (quantity: number) => void;

  disabled?: boolean;
}

/* ==========================================================
   THEME
   ========================================================== */

const GOLD = "#C9790B";

const ZONE_COLORS = [
  "#EAB85D",
  "#88C6D9",
  "#A48CCB",
  "#79B6A0",
  "#E39C91",
  "#B6A2DD",
];

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;

/* ==========================================================
   HELPERS
   ========================================================== */

function formatMoney(
  currency: string,
  amount: number
): string {
  return `${currency} ${amount.toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;
}

function clamp(
  value: number,
  minimum: number,
  maximum: number
): number {
  return Math.min(
    maximum,
    Math.max(minimum, value)
  );
}

function isValidPrice(
  value: number | null | undefined
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function getZoneColor(
  zone: EventBookingZone,
  index: number
): string {
  return (
    zone.color ||
    ZONE_COLORS[index % ZONE_COLORS.length]
  );
}

/* ==========================================================
   STADIUM SVG GEOMETRY
   ========================================================== */

/* ==========================================================
   LEGEND
   ========================================================== */

function VenueLegend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <span
        className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/10"
        style={{ backgroundColor: color }}
      />

      <span className="text-xs font-medium text-[#837262]">
        {label}
      </span>
    </div>
  );
}

/* ==========================================================
   ZOOM CONTROLS
   ========================================================== */

interface ZoomControlsProps {
  zoom: number;
  onChange: (zoom: number) => void;
}

function ZoomControls({
  zoom,
  onChange,
}: ZoomControlsProps) {
  const update = (direction: number) => {
    onChange(
      clamp(
        zoom + direction * ZOOM_STEP,
        MIN_ZOOM,
        MAX_ZOOM
      )
    );
  };

  return (
    <div className="flex items-center gap-1 rounded-full border border-[#e8dac8] bg-white p-1 shadow-sm">
      <button
        type="button"
        aria-label="Zoom out"
        title="Zoom out"
        disabled={zoom <= MIN_ZOOM}
        onClick={() => update(-1)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#86653a] transition hover:bg-[#fff1dd] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ZoomOut size={16} />
      </button>

      <span className="min-w-10.75 text-center text-xs font-extrabold tabular-nums text-[#624f3c]">
        {Math.round(zoom * 100)}%
      </span>

      <button
        type="button"
        aria-label="Zoom in"
        title="Zoom in"
        disabled={zoom >= MAX_ZOOM}
        onClick={() => update(1)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#86653a] transition hover:bg-[#fff1dd] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ZoomIn size={16} />
      </button>

      <div className="mx-1 h-5 w-px bg-[#eadfd0]" />

      <button
        type="button"
        aria-label="Reset zoom"
        title="Reset zoom"
        onClick={() => onChange(1)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#86653a] transition hover:bg-[#fff1dd]"
      >
        <RotateCcw size={15} />
      </button>
    </div>
  );
}

/* ==========================================================
   MAIN COMPONENT
   ========================================================== */

export default function InteractiveVenueMap({
  event,

  selectedZoneId = null,
  onZoneChange,

  selectedSeatIds = [],
  onSeatsChange,

  selectedTierId = "",
  onTierChange,

  quantity = 1,
  onQuantityChange,

  disabled = false,
}: InteractiveVenueMapProps) {
  /* ========================================================
     LOCAL DISPLAY STATE
     ======================================================== */

  const [zoom, setZoom] = useState(1);

  const [showTicketList, setShowTicketList] =
    useState(true);

  /* ========================================================
     EVENT CONFIGURATION
     ======================================================== */

  const mode = getEventBookingMode(event);

  const zones = getEventBookingZones(event);

  const tiers = getEventTicketTiers(event);

  const seating = getEventSeatingConfig(event);

  const stadium = getEventStadiumConfig(event);
  const isStadium = mode === "zone" && Boolean(stadium);
  const [showPrices, setShowPrices] = useState(false);

  /* ========================================================
     TICKET LIMITS
     ======================================================== */

  const configuredMaximum =
    event.maxTicketsPerBooking ?? 10;

  const seatingMaximum =
    seating?.maxSeatsPerBooking ?? configuredMaximum;

  const maximum = Math.max(
    1,
    Math.min(
      configuredMaximum,
      mode === "seat"
        ? seatingMaximum
        : configuredMaximum
    )
  );

  const minimum = clamp(
    event.minTicketsPerBooking ?? 1,
    1,
    maximum
  );

  /* ========================================================
     CURRENT SELECTION
     ======================================================== */

  const uniqueSelectedSeats = [
    ...new Set(selectedSeatIds),
  ];

  const selectedZone = zones.find(
    (zone) =>
      zone.id === selectedZoneId
  );

  const selectedTier =
    mode === "zone"
      ? tiers.find(
          (tier) =>
            tier.id === selectedZone?.ticketTierId
        )
      : tiers.find(
          (tier) =>
            tier.id === selectedTierId
        );

  const zonePrice = selectedZone
    ? getZoneTicketPrice(
        event,
        selectedZone.id
      )
    : null;

  const seatCalculation = calculateSelectedSeats(
    event,
    uniqueSelectedSeats
  );

  const selectedSeatLabels =
    uniqueSelectedSeats.map(
      (id) =>
        getEventSeat(event, id)?.label ?? id
    );

  const ticketCount =
    mode === "seat"
      ? uniqueSelectedSeats.length
      : quantity;

  /* ========================================================
     PRICE CALCULATION

     Matches the 5% demo service fee used by Checkout.
     ======================================================== */

  const seatSubtotal = uniqueSelectedSeats.reduce(
    (sum, seatId) => {
      const price = getSeatTicketPrice(
        event,
        seatId
      );

      return sum + (price ?? 0);
    },
    0
  );

  const subtotal =
    mode === "seat"
      ? seatSubtotal
      : mode === "zone"
        ? (zonePrice ?? 0) * quantity
        : (
            selectedTier?.available !== false &&
            isValidPrice(selectedTier?.price)
              ? selectedTier.price
              : 0
          ) * quantity;

  const serviceFee = Math.round(
    subtotal * 0.05
  );

  const total = subtotal + serviceFee;

  /* ========================================================
     SELECTION ACTIONS
     ======================================================== */

  const selectZone = (
    zone: EventBookingZone
  ) => {
    if (
      disabled ||
      !onZoneChange ||
      zone.available === false
    ) {
      return;
    }

    const price = getZoneTicketPrice(
      event,
      zone.id
    );

    if (!isValidPrice(price)) {
      return;
    }

    onZoneChange(zone.id);
  };

  const selectTier = (
    tierId: string
  ) => {
    if (
      disabled ||
      !onTierChange ||
      mode !== "general"
    ) {
      return;
    }

    const tier = tiers.find(
      (item) => item.id === tierId
    );

    if (
      !tier ||
      tier.available === false ||
      !isValidPrice(tier.price)
    ) {
      return;
    }

    onTierChange(tierId);
  };

  const toggleSeat = (
    seatId: string
  ) => {
    if (
      disabled ||
      !onSeatsChange
    ) {
      return;
    }

    if (uniqueSelectedSeats.includes(seatId)) {
      onSeatsChange(
        uniqueSelectedSeats.filter(
          (id) => id !== seatId
        )
      );

      return;
    }

    if (
      uniqueSelectedSeats.length >= maximum ||
      !isEventSeatAvailable(
        event,
        seatId
      )
    ) {
      return;
    }

    onSeatsChange([
      ...uniqueSelectedSeats,
      seatId,
    ]);
  };

  const changeQuantity = (
    difference: number
  ) => {
    if (
      disabled ||
      !onQuantityChange ||
      mode === "seat"
    ) {
      return;
    }

    const next = clamp(
      quantity + difference,
      minimum,
      maximum
    );

    onQuantityChange(next);
  };

  /* ========================================================
     DISPLAY INFORMATION
     ======================================================== */

  const layoutTitle =
    mode === "seat"
      ? "Auditorium Seating Layout"
      : mode === "zone"
        ? isStadium
          ? "Stadium Seating Layout"
          : "Event Area Selection"
        : "General Admission";

  const selectionLabel =
    mode === "seat"
      ? `${uniqueSelectedSeats.length} seat(s) selected`
      : mode === "zone"
        ? selectedZone?.name ?? "Select a section"
        : selectedTier?.name ?? "Select tickets";

  const hasConfiguredMap =
    mode === "general" ||
    (mode === "zone" && zones.length > 0) ||
    (
      mode === "seat" &&
      !!seating &&
      seating.rows.length > 0
    );

  /* ========================================================
     RENDER
     ======================================================== */

  return (
    <section className="overflow-hidden rounded-[25px] border border-[#e9dfd0] bg-white shadow-[0_12px_38px_rgba(67,38,10,0.06)]">

      {/* ====================================================
          HEADER
          ==================================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee3d5] bg-[#fffcf7] px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff0d8] text-[#c9790b]">
            {mode === "seat" ? (
              <Armchair size={22} />
            ) : mode === "zone" ? (
              <MapPin size={22} />
            ) : (
              <Ticket size={22} />
            )}
          </span>

          <div className="min-w-0">
            <h2 className="text-[17px] font-extrabold text-[#292018]">
              {mode === "seat"
                ? "Choose Your Seats"
                : mode === "zone"
                  ? "Choose Your Event Area"
                  : "Choose Your Tickets"}
            </h2>

            <p className="mt-1 text-xs text-[#8d7e70]">
              {event.venue}
            </p>
          </div>
        </div>

        {mode !== "general" && (
          <ZoomControls
            zoom={zoom}
            onChange={setZoom}
          />
        )}
      </div>

      {/* ====================================================
          MAP AND PRICE PANEL
          ==================================================== */}

      <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_300px]">

        {/* ==================================================
            LEFT SIDE — VENUE MAP
            ================================================== */}

        <div className="min-w-0 border-b border-[#eee4d8] bg-[#f6f7f9] p-3 sm:p-5 lg:border-b-0 lg:border-r">

          {/* MAP TITLE */}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h3 className="text-[12px] font-extrabold uppercase tracking-[0.09em] text-[#655647]">
                {layoutTitle}
              </h3>

              <p className="mt-1 text-xs text-[#a08d7b]">
                Interactive event layout · Demo
              </p>
            </div>

            <span className="max-w-full rounded-full border border-[#e8d9c4] bg-white px-3 py-1.5 text-xs font-bold text-[#a17438]">
              {selectionLabel}
            </span>
          </div>

          {/* ================================================
              NO LAYOUT CONFIGURATION
              ================================================ */}

          {!hasConfiguredMap && (
            <div className="flex min-h-75 flex-col items-center justify-center rounded-[18px] border border-dashed border-[#ddcfbc] bg-white p-6 text-center">

              <MapPin
                size={35}
                className="text-[#c9790b]"
              />

              <h3 className="mt-4 text-[16px] font-bold">
                Venue Layout Unavailable
              </h3>

              <p className="mt-2 max-w-[320px] text-[12px] leading-relaxed text-[#877667]">
                The event organizer has not configured
                the area or seating plan for this event.
              </p>
            </div>
          )}

          {/* ================================================
              STADIUM INTERACTIVE MAP
              ================================================ */}

          {mode === "zone" && stadium && (
            <div className="min-w-0 rounded-2xl border border-[#e4e6e9] bg-white p-2 sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-2 px-2">
                <span className="text-sm font-semibold capitalize">{stadium.sport} · {stadium.layout}</span>
                <button type="button" aria-pressed={showPrices} onClick={() => setShowPrices(v => !v)} className="min-h-11 rounded-xl border border-[#e8dac8] px-3 text-sm font-semibold text-[#86653a]">{showPrices ? "Hide prices" : "Show prices"}</button>
              </div>
              <div className="max-h-[65dvh] overflow-auto overscroll-contain rounded-xl bg-[#f7f4ee]">
                <div className="mx-auto" style={{ width: `${zoom * 100}%` }}>
                  <svg viewBox="0 0 1000 1000" className="block h-auto w-full" role="group" aria-label="Interactive stadium sections">
                    <rect width={1000} height={1000} fill="#f7f4ee" />
                    {stadium.mapImage ? <image href={stadium.mapImage} width={1000} height={1000} preserveAspectRatio="none" /> : stadium.layout !== "custom" && (
                      <g pointerEvents="none">
                        {stadium.layout === "oval" ? <ellipse cx={500} cy={500} rx={200} ry={300} fill="#b8d8b1" /> : <rect x={300} y={250} width={400} height={500} rx={stadium.layout === "arena" ? 80 : 8} fill="#b8d8b1" />}
                        {stadium.sport === "cricket" ? <g><rect x={480} y={420} width={40} height={160} rx={4} fill="#d9c28b"/><path d="M470 440 H530 M470 560 H530" stroke="white" strokeWidth={4}/></g> : stadium.sport === "athletics" ? <g>{[0,1,2,3].map(i => <rect key={i} x={330+i*12} y={280+i*12} width={340-i*24} height={440-i*24} rx={150-i*12} fill="none" stroke="#b86b50" strokeWidth={7}/>)}</g> : stadium.sport === "boxing" ? <rect x={405} y={405} width={190} height={190} fill="#c7d9e7" stroke="white" strokeWidth={8}/> : stadium.sport !== "other" ? <g fill="none" stroke="white" strokeWidth={5}><rect x={360} y={330} width={280} height={340} rx={4}/><path d="M360 500 H640"/>{["football","basketball","hockey","rugby"].includes(stadium.sport) && <circle cx={500} cy={500} r={42}/>} {stadium.sport === "football" && <path d="M430 330 V390 H570 V330 M430 670 V610 H570 V670"/>}{["tennis","badminton","volleyball"].includes(stadium.sport) && <path d="M390 330 V670 M610 330 V670 M360 430 H640 M360 570 H640"/>}</g> : null}
                      </g>
                    )}
                    {stadium.sections.map(section => {
                      const zone = zones.find(z => z.id === section.zoneId);
                      if (!zone) return null;
                      const price = getZoneTicketPrice(event, zone.id);
                      const available = zone.available !== false && isValidPrice(price);
                      const active = selectedZoneId === zone.id;
                      return <g key={section.id}>
                        <polygon points={section.points.map(p => `${p.x},${p.y}`).join(" ")} fill={available ? getZoneColor(zone, zones.indexOf(zone)) : "#CDD0D4"} fillOpacity={active ? 1 : 0.82} stroke={active ? GOLD : "white"} strokeWidth={active ? 9 : 4} role="button" tabIndex={!disabled && available && onZoneChange ? 0 : -1} aria-disabled={disabled || !available || !onZoneChange} aria-pressed={active} aria-label={`${zone.name}, ${available ? formatMoney(event.currency, price) : "Unavailable"}`} onClick={() => selectZone(zone)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectZone(zone); } }} className={available && !disabled ? "cursor-pointer hover:brightness-105 focus-visible:outline-2 focus-visible:outline-[#C9790B]" : "cursor-not-allowed"} />
                        <text x={section.labelPosition.x} y={section.labelPosition.y} textAnchor="middle" dominantBaseline="middle" fontSize={26} fontWeight={700} fill="#30271d" pointerEvents="none">{zone.name}</text>
                        {showPrices && available && <text x={section.labelPosition.x} y={section.labelPosition.y+34} textAnchor="middle" fontSize={24} fill="#30271d" pointerEvents="none">{formatMoney(event.currency, price)}</text>}
                      </g>;
                    })}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* ================================================
              CONCERT INTERACTIVE MAP
              ================================================ */}

          {mode === "zone" &&
            !isStadium &&
            zones.length > 0 && (

            <div className="overflow-auto rounded-[20px] border border-[#e7dfd4] bg-[#fffdfa] p-4 sm:p-6">

              <div
                className="mx-auto"
                style={{
                  width: `${zoom * 100}%`,
                  minWidth: `${300 * zoom}px`,
                }}
              >

                {/* STAGE */}

                {event.category.toLowerCase() !== "sports" && <div className="relative mx-auto flex h-16.25 w-[80%] items-center justify-center rounded-b-[42px] rounded-t-xl bg-linear-to-r from-[#241812] via-[#573623] to-[#241812] shadow-[0_10px_25px_rgba(30,20,12,0.18)]">

                  <span className="text-[12px] font-extrabold uppercase tracking-[0.3em] text-white">
                    Stage
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 h-0.75 bg-linear-to-r from-transparent via-[#e4a842] to-transparent" />
                </div>}

                <p className="mb-5 mt-4 text-center text-xs font-bold uppercase tracking-[0.16em] text-[#9c8974]">
                  Select an event area
                </p>

                {/* CONCERT SECTIONS */}

                <div className="mx-auto max-w-135 space-y-2.5">

                  {zones.map(
                    (zone, index) => {
                      const active =
                        selectedZoneId === zone.id;

                      const price =
                        getZoneTicketPrice(
                          event,
                          zone.id
                        );

                      const available =
                        zone.available !== false &&
                        isValidPrice(price);

                      const tier =
                        getEventTicketTier(
                          event,
                          zone.ticketTierId
                        );

                      const color =
                        getZoneColor(
                          zone,
                          index
                        );

                      return (
                        <button
                          key={zone.id}
                          type="button"
                          disabled={
                            disabled || !available
                          }
                          aria-pressed={active}
                          onClick={() =>
                            selectZone(zone)
                          }
                          className={`relative flex min-h-27 w-full flex-col items-center justify-center overflow-hidden rounded-[18px] border-[3px] px-4 py-4 text-center transition-all duration-200 ${
                            active
                              ? "border-[#A76C10] shadow-[0_0_0_4px_rgba(201,121,11,0.12)]"
                              : "border-white hover:border-[#E9B670]"
                          } ${
                            !available
                              ? "cursor-not-allowed opacity-50"
                              : "cursor-pointer"
                          }`}
                          style={{
                            backgroundColor:
                              available
                                ? color
                                : "#DADADA",
                          }}
                        >

                          <span className="text-[13px] font-extrabold text-[#241B13]">
                            {zone.name}
                          </span>

                          <span className="mt-1 text-xs font-medium text-[#493A2A]">
                            {zone.description ||
                              tier?.name ||
                              "Event area"}
                          </span>

                          <span className="mt-2 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-[#6B4213]">
                            {available
                              ? formatMoney(
                                  event.currency,
                                  price
                                )
                              : "Unavailable"}
                          </span>

                          {active && (
                            <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#241B13] text-white">
                              <Check size={16} />
                            </span>
                          )}
                        </button>
                      );
                    }
                  )}
                </div>

                <p className="mt-5 text-center text-xs leading-relaxed text-[#9B8976]">
                  Illustrative area layout. Actual areas,
                  dimensions and capacity are
                  organizer-configured.
                </p>
              </div>
            </div>
          )}

          {/* ================================================
              THEATRE SEATING LAYOUT
              ================================================ */}

          {mode === "seat" && seating && (
            <div className="overflow-auto rounded-[20px] border border-[#e7e0d7] bg-white p-3 sm:p-5">

              <div
                className="mx-auto w-max min-w-full"
                style={
                  {
                    zoom,
                  } as CSSProperties
                }
              >

                {/* FRONT STAGE */}

                {(
                  !seating.stagePosition ||
                  seating.stagePosition === "top"
                ) && (
                  <div className="mx-auto mb-7 flex h-11.25 w-[75%] min-w-50 max-w-125 items-center justify-center rounded-b-4xl rounded-t-lg bg-linear-to-r from-[#241B14] via-[#5A3A28] to-[#241B14] text-xs font-extrabold uppercase tracking-[0.2em] text-white shadow-md">
                    {seating.stageLabel || "STAGE"}
                  </div>
                )}

                {/* ROWS */}

                <div className="flex flex-col items-center gap-3">

                  {seating.rows.map((row) => {
                    const middleIndex =
                      Math.floor(
                        row.seats.length / 2
                      );

                    return (
                      <div
                        key={row.id}
                        className="flex w-max items-center gap-2"
                      >

                        <span className="w-6 shrink-0 text-center text-xs font-extrabold text-[#9B846A]">
                          {row.label}
                        </span>

                        <div className="flex items-center gap-1.5 sm:gap-2">

                          {row.seats.map(
                            (seat, index) => {
                              const active =
                                uniqueSelectedSeats.includes(
                                  seat.id
                                );

                              const available =
                                isEventSeatAvailable(
                                  event,
                                  seat.id
                                );

                              const tier =
                                getEventTicketTier(
                                  event,
                                  seat.ticketTierId
                                );

                              const seatPrice =
                                getSeatTicketPrice(
                                  event,
                                  seat.id
                                );

                              const seatColor =
                                seat.ticketTierId === "vip"
                                  ? "#FFE4B1"
                                  : seat.ticketTierId === "gold"
                                    ? "#FFF0D3"
                                    : "#FFFFFF";

                              return (
                                <div
                                  key={seat.id}
                                  className="flex items-center"
                                >
                                  {/* CENTER AISLE */}

                                  {index === middleIndex && (
                                    <span className="w-4 shrink-0 sm:w-7" />
                                  )}

                                  <button
                                    type="button"
                                    disabled={
                                      disabled ||
                                      !available
                                    }
                                    onClick={() =>
                                      toggleSeat(
                                        seat.id
                                      )
                                    }
                                    aria-pressed={active}
                                    aria-label={`Seat ${seat.label}, ${
                                      available
                                        ? `${tier?.name ?? "Seat"}, ${formatMoney(
                                            event.currency,
                                            seatPrice ?? 0
                                          )}`
                                        : "unavailable"
                                    }`}
                                    title={`Seat ${seat.label} · ${
                                      available
                                        ? tier?.name ?? "Available"
                                        : "Unavailable"
                                    }`}
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-t-[11px] rounded-b-[5px] border text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9790B] sm:h-11 sm:w-11 ${
                                      !available
                                        ? "cursor-not-allowed border-[#C7C4C0] bg-[#D8D8D8] text-[#8C8985]"
                                        : active
                                          ? "border-[#A66A0D] bg-[#C9790B] text-white shadow-[0_4px_10px_rgba(201,121,11,0.25)]"
                                          : "border-[#D8CBB8] text-[#6F5A42] hover:border-[#C9790B] hover:brightness-95"
                                    }`}
                                    style={
                                      available && !active
                                        ? {
                                            backgroundColor:
                                              seatColor,
                                          }
                                        : undefined
                                    }
                                  >
                                    {active ? (
                                      <Check size={16} />
                                    ) : (
                                      seat.number
                                    )}
                                  </button>
                                </div>
                              );
                            }
                          )}
                        </div>

                        <span className="w-6 shrink-0 text-center text-xs font-extrabold text-[#9B846A]">
                          {row.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* BOTTOM STAGE */}

                {seating.stagePosition === "bottom" && (
                  <div className="mx-auto mt-7 flex h-11.25 w-[75%] min-w-50 max-w-125 items-center justify-center rounded-t-4xl rounded-b-lg bg-[#34241B] text-xs font-extrabold uppercase tracking-[0.2em] text-white">
                    {seating.stageLabel || "STAGE"}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================
              GENERAL ADMISSION
              ================================================ */}

          {mode === "general" && (
            <div className="flex min-h-65 flex-col items-center justify-center rounded-[20px] border border-[#E8E0D6] bg-white px-6 py-9 text-center">

              <span className="flex h-16 w-16 items-center justify-center rounded-[19px] bg-[#FFF0DD] text-[#C9790B]">
                <Ticket size={30} />
              </span>

              <h3 className="mt-5 font-serif text-[23px] font-bold text-[#30251B]">
                General Admission
              </h3>

              <p className="mt-3 max-w-85 text-[12px] leading-[1.8] text-[#877766]">
                This event does not require a reserved
                seat or a specific event section.
                Choose your ticket category and
                quantity from the panel.
              </p>
            </div>
          )}

          {/* ================================================
              SEATING LEGEND
              ================================================ */}

          {mode !== "general" && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-xl border border-[#E8E4DD] bg-white px-4 py-3">

              {mode === "seat" ? (
                <>
                  <VenueLegend
                    color="#FFFFFF"
                    label="Standard"
                  />

                  <VenueLegend
                    color="#FFF0D3"
                    label="Gold"
                  />

                  <VenueLegend
                    color="#FFE4B1"
                    label="VIP"
                  />

                  <VenueLegend
                    color="#C9790B"
                    label="Selected"
                  />

                  <VenueLegend
                    color="#D8D8D8"
                    label="Unavailable"
                  />
                </>
              ) : (
                <>
                  <VenueLegend
                    color="#EAB85D"
                    label="Available Area"
                  />

                  <VenueLegend
                    color="#C9790B"
                    label="Selected"
                  />

                  <VenueLegend
                    color="#CDD0D4"
                    label="Unavailable"
                  />
                </>
              )}
            </div>
          )}

          {/* MAP DISCLAIMER */}

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E9DDC9] bg-white p-3">

            <Info
              size={16}
              className="mt-0.5 shrink-0 text-[#A77A35]"
            />

            <p className="text-xs leading-[1.7] text-[#8B7865]">
              Illustrative venue map. Real event sections,
              seating positions, prices and availability
              must be confirmed by the organizer.
              No real seats are reserved here.
            </p>
          </div>
        </div>

        {/* ==================================================
            RIGHT SIDE — SECTIONS / PRICES
            ================================================== */}

        <aside className="min-w-0 bg-white p-4 sm:p-5">

          {/* PANEL HEADER */}

          <button
            type="button"
            onClick={() =>
              setShowTicketList(
                (current) => !current
              )
            }
            aria-expanded={showTicketList}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <div>
              <h3 className="text-[14px] font-extrabold text-[#30241B]">
                {mode === "zone"
                  ? "Available Areas"
                  : mode === "seat"
                    ? "Seating Prices"
                    : "Ticket Categories"}
              </h3>

              <p className="mt-1 text-xs text-[#96816D]">
                {mode === "seat"
                  ? "Prices depend on seat category"
                  : "Price per ticket"}
              </p>
            </div>

            {showTicketList ? (
              <ChevronUp
                size={18}
                className="text-[#856B4F]"
              />
            ) : (
              <ChevronDown
                size={18}
                className="text-[#856B4F]"
              />
            )}
          </button>

          {/* ================================================
              PRICE LIST
              ================================================ */}

          {showTicketList && (
            <div className="mt-4 space-y-2">

              {/* AREA / ZONE PRICING */}

              {mode === "zone" &&
                zones.map(
                  (zone, index) => {
                    const tier =
                      getEventTicketTier(
                        event,
                        zone.ticketTierId
                      );

                    const price =
                      getZoneTicketPrice(
                        event,
                        zone.id
                      );

                    const available =
                      zone.available !== false &&
                      isValidPrice(price);

                    const active =
                      selectedZoneId === zone.id;

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        disabled={
                          disabled || !available
                        }
                        onClick={() =>
                          selectZone(zone)
                        }
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-[14px] border p-3 text-left transition-all ${
                          active
                            ? "border-[#D58B1D] bg-[#FFF3DF] shadow-sm"
                            : "border-[#EEE2D4] bg-white hover:border-[#E8BB80]"
                        } ${
                          !available
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }`}
                      >

                        <span
                          className="h-11 w-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              available
                                ? getZoneColor(
                                    zone,
                                    index
                                  )
                                : "#CFCFCF",
                          }}
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-extrabold text-[#35271B]">
                            {zone.name}
                          </span>

                          <span className="mt-1 block text-xs text-[#978573]">
                            {available
                              ? tier?.name ||
                                "Event admission"
                              : "Unavailable"}
                          </span>
                        </span>

                        <span className="shrink-0 text-right">

                          <span className="block text-[12px] font-extrabold text-[#B67617]">
                            {available
                              ? formatMoney(
                                  event.currency,
                                  price
                                )
                              : "Sold Out"}
                          </span>

                          {active && (
                            <Check
                              size={16}
                              className="ml-auto mt-1 text-[#C9790B]"
                            />
                          )}
                        </span>
                      </button>
                    );
                  }
                )}

              {/* SEAT / GENERAL PRICES */}

              {mode !== "zone" &&
                tiers.map((tier) => {
                  const available =
                    tier.available !== false &&
                    isValidPrice(tier.price);

                  const active =
                    mode === "general" &&
                    selectedTierId === tier.id;

                  return (
                    <button
                      key={tier.id}
                      type="button"
                      disabled={
                        disabled ||
                        mode === "seat" ||
                        !available
                      }
                      onClick={() =>
                        selectTier(tier.id)
                      }
                      aria-pressed={
                        mode === "general"
                          ? active
                          : undefined
                      }
                      className={`flex w-full items-center justify-between gap-3 rounded-[14px] border p-3 text-left transition ${
                        active
                          ? "border-[#D58B1D] bg-[#FFF3DF]"
                          : "border-[#EEE2D4] bg-white"
                      } ${
                        mode === "general" &&
                        available
                          ? "hover:border-[#E8BB80]"
                          : ""
                      } ${
                        !available
                          ? "opacity-50"
                          : ""
                      }`}
                    >
                      <span className="min-w-0">

                        <span className="block text-[12px] font-bold text-[#3B2B1F]">
                          {tier.name}
                        </span>

                        {tier.description && (
                          <span className="mt-1 block text-xs text-[#94816D]">
                            {tier.description}
                          </span>
                        )}
                      </span>

                      <span className="shrink-0 text-right">

                        <span className="block text-[12px] font-extrabold text-[#B67617]">
                          {available
                            ? formatMoney(
                                event.currency,
                                tier.price
                              )
                            : "Unavailable"}
                        </span>

                        {active && (
                          <Check
                            size={15}
                            className="ml-auto mt-1 text-[#C9790B]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
            </div>
          )}

          {/* ================================================
              SELECTED ZONE DETAILS
              ================================================ */}

          {mode === "zone" && selectedZone && (
            <div className="mt-5 rounded-[15px] border border-[#EED9B6] bg-[#FFF8EB] p-4">

              <p className="text-xs font-bold uppercase tracking-wide text-[#A47B41]">
                Selected Area
              </p>

              <p className="mt-2 text-[13px] font-extrabold text-[#463019]">
                {selectedZone.name}
              </p>

              {selectedZone.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#80694B]">
                  {selectedZone.description}
                </p>
              )}

              {selectedZone.benefits?.map(
                (benefit, index) => (
                  <p
                    key={index}
                    className="mt-2 flex items-center gap-2 text-xs text-[#82623B]"
                  >
                    <Check
                      size={14}
                      className="shrink-0 text-[#C9790B]"
                    />
                    {benefit}
                  </p>
                )
              )}
            </div>
          )}

          {/* ================================================
              SELECTED SEATS
              ================================================ */}

          {mode === "seat" && (
            <div className="mt-5 border-t border-[#EEE4D8] pt-4">

              <div className="flex items-center justify-between gap-3">

                <h4 className="text-[12px] font-extrabold text-[#382A1D]">
                  Selected Seats
                </h4>

                <span className="rounded-full bg-[#FFF0D8] px-2.5 py-1 text-xs font-bold text-[#A66D1A]">
                  {uniqueSelectedSeats.length}/{maximum}
                </span>
              </div>

              {selectedSeatLabels.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">

                  {selectedSeatLabels.map(
                    (label, index) => (
                      <button
                        key={
                          uniqueSelectedSeats[index]
                        }
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          toggleSeat(
                            uniqueSelectedSeats[index]
                          )
                        }
                        title={`Remove seat ${label}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8CEAA] bg-[#FFF4E4] px-3 py-2 text-xs font-bold text-[#A66D1D] transition hover:bg-[#FFE8C5]"
                      >
                        <Armchair size={13} />
                        {label}
                        <span aria-hidden="true">
                          ×
                        </span>
                      </button>
                    )
                  )}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-[#EADACA] p-4 text-center">

                  <Armchair
                    size={23}
                    className="mx-auto text-[#C79D6C]"
                  />

                  <p className="mt-2 text-xs text-[#998575]">
                    No seats selected
                  </p>
                </div>
              )}

              {!seatCalculation.valid &&
                uniqueSelectedSeats.length > 0 && (
                  <p
                    role="alert"
                    className="mt-3 text-xs leading-relaxed text-red-600"
                  >
                    {seatCalculation.error}
                  </p>
                )}
            </div>
          )}

          {/* ================================================
              TICKET QUANTITY
              ================================================ */}

          {mode !== "seat" && (
            <div className="mt-5 border-t border-[#EEE4D8] pt-5">

              <h4 className="flex items-center gap-2 text-[12px] font-extrabold">
                <UsersRound
                  size={17}
                  className="text-[#C9790B]"
                />
                Number of Tickets
              </h4>

              <div className="mt-4 flex items-center justify-between gap-3">

                <span className="text-xs text-[#94816D]">
                  Max {maximum}
                </span>

                <div className="flex items-center gap-2 rounded-full border border-[#E8D8C4] bg-white p-1">

                  <button
                    type="button"
                    aria-label="Decrease ticket quantity"
                    disabled={
                      disabled ||
                      quantity <= minimum
                    }
                    onClick={() =>
                      changeQuantity(-1)
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#FFF0DA] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="w-6 text-center text-[14px] font-extrabold tabular-nums">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase ticket quantity"
                    disabled={
                      disabled ||
                      quantity >= maximum
                    }
                    onClick={() =>
                      changeQuantity(1)
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#FFF0DA] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================
              PRICE SUMMARY
              ================================================ */}

          <div className="mt-5 space-y-3 border-t border-[#EEE4D8] pt-5">

            <div className="flex justify-between gap-3 text-xs">

              <span className="text-[#8B7A68]">
                {ticketCount} Ticket
                {ticketCount === 1
                  ? ""
                  : "s"}
              </span>

              <span className="font-bold text-[#33291F]">
                {formatMoney(
                  event.currency,
                  subtotal
                )}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-xs">

              <span className="text-[#8B7A68]">
                Service Fee (5%)
              </span>

              <span className="font-bold text-[#33291F]">
                {formatMoney(
                  event.currency,
                  serviceFee
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#EEE4D8] pt-4">

              <span className="text-[13px] font-extrabold">
                Demo Total
              </span>

              <span className="text-[19px] font-extrabold text-[#C9790B]">
                {formatMoney(
                  event.currency,
                  total
                )}
              </span>
            </div>
          </div>

          {/* FOOTER INFO */}

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#FFF6E7] p-3">

            <Info
              size={16}
              className="mt-0.5 shrink-0 text-[#B77920]"
            />

            <p className="text-xs leading-relaxed text-[#886D47]">
              Prices and selection are for demonstration.
              Real inventory and admission require
              server-side booking verification.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
