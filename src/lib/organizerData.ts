import { useEffect, useState } from "react";

import {
  ADMIN_EVENTS_STORAGE_KEY,
  ADMIN_DATA_CHANGE_EVENT,
  getPublicEvents,
  type EventBookingZone,
} from "@/data/events";

import {
  getAllDemoBookings,
  resolveBookingTicketAllocations,
  BOOKINGS_CHANGE_EVENT,
  type CustomerBooking,
} from "./customerBookings";

import {
  getOrganizerSession,
  subscribeOrganizerSession,
} from "./organizerSession";

/* ==========================================================
   STORAGE CONFIGURATION
   ========================================================== */

// Browser-local demo data only.
// No server-side authorization or payment verification.

const ORGANIZERS_STORAGE_KEY =
  "vizha_admin_organizers_v1";

/* ==========================================================
   ORGANIZER PROFILE TYPES
   ========================================================== */

export interface OrganizerProfile {
  id: string;

  // Organization information

  name: string;
  displayName: string;
  organizerType: string;
  logo: string;
  registrationNumber: string;
  website: string;
  description: string;

  // Contact information

  contactName: string;
  contactPosition: string;
  email: string;
  phone: string;
  whatsapp: string;

  // Address information

  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;

  // Account information

  status: string;
  verificationStatus: string;
  portalEmail: string;
  portalEnabled: boolean;
  createdAt: string;
}

/* ==========================================================
   ADMIN TICKET CATEGORY TYPES
   ========================================================== */

interface AdminTier {
  id: string;
  name: string;
  price: number;
  capacity: number;
  maxPerBooking: number;
  description?: string;
  enabled?: boolean;
}

/* ==========================================================
   ADMIN EVENT TYPES
   ========================================================== */

export interface AdminEvent {
  id: string;
  title: string;
  category: string;
  description: string;

  country: string;
  city: string;
  venue: string;

  date: string;
  time: string;
  endDate?: string;
  endTime?: string;

  price: number;
  capacity: number;
  currency: string;

  organizerId: string;
  status: "Draft" | "Published";
  createdAt: string;

  ticketTiers?: AdminTier[];
  bookingZones?: EventBookingZone[];

  admissionType?: string;
  stagePosition?: string;
  venueNotes?: string;

  imageUrl?: string;
  venueLayoutImage?: string;

  salesStart?: string;
  salesEnd?: string;

  refundPolicy?: string;
  terms?: string;
  bookingEnabled?: boolean;
}

/* ==========================================================
   ALLOCATION SUMMARY TYPES
   ========================================================== */

export interface AllocationSummary {
  id: string;
  name: string;

  capacity: number | null;
  booked: number;
  remaining: number | null;

  sales: Record<string, number>;
}

/* ==========================================================
   SAFE TEXT HELPER
   ========================================================== */

function safeText(value: unknown): string {
  return typeof value === "string"
    ? value.trim()
    : "";
}

/* ==========================================================
   FETCH CURRENT ORGANIZER PROFILE
   ========================================================== */

export function getOrganizerProfile(): OrganizerProfile | null {
  const session = getOrganizerSession();

  if (!session || typeof window === "undefined") {
    return null;
  }

  try {
    const stored = localStorage.getItem(
      ORGANIZERS_STORAGE_KEY
    );

    if (!stored) {
      return null;
    }

    const organizers = JSON.parse(stored);

    if (!Array.isArray(organizers)) {
      return null;
    }

    const organizer = organizers.find(
      (item) => item?.id === session.id
    );

    if (!organizer) {
      return null;
    }

    return {
      id: session.id,

      /* Organization Information */

      name:
        safeText(organizer.name) ||
        session.name,

      displayName: safeText(
        organizer.displayName
      ),

      organizerType: safeText(
        organizer.organizerType
      ),

      logo: safeText(organizer.logo),

      registrationNumber: safeText(
        organizer.registrationNumber
      ),

      website: safeText(organizer.website),

      description: safeText(
        organizer.description
      ),

      /* Contact Information */

      contactName: safeText(
        organizer.contactName
      ),

      contactPosition: safeText(
        organizer.contactPosition
      ),

      email: safeText(organizer.email),

      phone: safeText(organizer.phone),

      whatsapp: safeText(organizer.whatsapp),

      /* Address Information */

      addressLine1: safeText(
        organizer.addressLine1
      ),

      addressLine2: safeText(
        organizer.addressLine2
      ),

      city: safeText(organizer.city),

      region: safeText(organizer.region),

      postalCode: safeText(
        organizer.postalCode
      ),

      country: safeText(organizer.country),

      /* Account Information */

      status: safeText(organizer.status),

      verificationStatus: safeText(
        organizer.verificationStatus
      ),

      portalEmail: session.email,

      portalEnabled:
        organizer.portalEnabled === true,

      createdAt: safeText(
        organizer.createdAt
      ),
    };
  } catch {
    return null;
  }
}

/* ==========================================================
   CREATE DEFAULT TICKET CATEGORY
   ========================================================== */

function createTier(
  id: string,
  name: string,
  price: number,
  capacity: number
): AdminTier {
  return {
    id,
    name,
    price,
    capacity,

    maxPerBooking: Math.min(
      10,
      capacity
    ),

    description: "",
    enabled: true,
  };
}

/* ==========================================================
   CREATE SAMPLE EVENT
   ========================================================== */

function createSampleEvent(data: {
  id: string;
  title: string;
  category: string;
  description: string;

  country: string;
  city: string;
  venue: string;

  date: string;
  time: string;

  price: number;
  capacity: number;
  currency: string;

  organizerId: string;
  status: "Draft" | "Published";
  createdAt: string;
}): AdminEvent {
  return {
    ...data,

    endDate: "",
    endTime: "",

    ticketTiers: [
      createTier(
        `${data.id}-GENERAL`,
        "General Admission",
        data.price,
        data.capacity
      ),
    ],

    admissionType: "general",

    stagePosition: "",
    venueNotes: "",

    imageUrl: "",
    venueLayoutImage: "",

    salesStart: "",
    salesEnd: "",

    refundPolicy: "",
    terms: "",

    bookingEnabled: true,
  };
}

/* ==========================================================
   INITIAL DEMO EVENTS
   ========================================================== */

const initialEvents: AdminEvent[] = [
  createSampleEvent({
    id: "EVT-001",

    title: "Yuvan Live in Concert",
    category: "Concerts",
    description: "Live music event.",

    country: "Sri Lanka",
    city: "Jaffna",
    venue: "Jaffna Cultural Centre",

    date: "2026-10-25",
    time: "19:00",

    price: 2500,
    capacity: 1200,
    currency: "LKR",

    organizerId: "ORG-001",
    status: "Published",

    createdAt: "2026-10-01T10:00:00.000Z",
  }),

  createSampleEvent({
    id: "EVT-002",

    title: "Bharathanatyam Arangetram",
    category: "Cultural",
    description: "Classical dance performance.",

    country: "Sri Lanka",
    city: "Colombo",
    venue: "Colombo Music Hall",

    date: "2026-10-28",
    time: "18:30",

    price: 1000,
    capacity: 350,
    currency: "LKR",

    organizerId: "ORG-001",
    status: "Published",

    createdAt: "2026-10-02T10:00:00.000Z",
  }),

  createSampleEvent({
    id: "EVT-003",

    title: "Tamil Stand-up Comedy Night",
    category: "Comedy",
    description: "An evening of stand-up comedy.",

    country: "Sri Lanka",
    city: "Batticaloa",
    venue: "Batticaloa Town Hall",

    date: "2026-11-05",
    time: "19:30",

    price: 1500,
    capacity: 300,
    currency: "LKR",

    organizerId: "ORG-001",
    status: "Draft",

    createdAt: "2026-10-03T10:00:00.000Z",
  }),

  createSampleEvent({
    id: "EVT-004",

    title: "International Music Festival",
    category: "Concerts",
    description: "International festival concept.",

    country: "United Kingdom",
    city: "London",
    venue: "Venue to be confirmed",

    date: "",
    time: "",

    price: 25,
    capacity: 2000,
    currency: "GBP",

    organizerId: "ORG-002",
    status: "Draft",

    createdAt: "2026-11-01T10:00:00.000Z",
  }),
];

/* ==========================================================
   READ ADMIN EVENTS
   ========================================================== */

function readEvents(): AdminEvent[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = localStorage.getItem(
      ADMIN_EVENTS_STORAGE_KEY
    );

    if (raw === null) {
      return initialEvents;
    }

    const value: unknown = JSON.parse(raw);

    if (!Array.isArray(value)) {
      return [];
    }

    return value.filter(
      (event) =>
        event &&
        typeof event.id === "string" &&
        typeof event.organizerId === "string"
    );
  } catch {
    return [];
  }
}

/* ==========================================================
   CAPACITY HELPER
   ========================================================== */

function capacityOf(
  value: unknown
): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
    ? value
    : null;
}

/* ==========================================================
   CURRENCY TOTAL HELPER
   ========================================================== */

function addMoney(
  target: Record<string, number>,
  currency: string,
  amount: number
): void {
  target[currency] =
    (target[currency] ?? 0) + amount;
}

/* ==========================================================
   CREATE ALLOCATION SUMMARY
   ========================================================== */

function row(
  id: string,
  name: string,
  capacity: number | null
): AllocationSummary {
  return {
    id,
    name,
    capacity,

    booked: 0,
    remaining: capacity,

    sales: Object.create(null),
  };
}

/* ==========================================================
   GENERATE EVENT PERFORMANCE REPORT
   ========================================================== */

function report(
  event: AdminEvent,
  bookings: CustomerBooking[],
  publicEvent:
    | ReturnType<typeof getPublicEvents>[number]
    | undefined
) {
  const tiers = new Map<
    string,
    AllocationSummary
  >();

  const zones = new Map<
    string,
    AllocationSummary
  >();

  /* Ticket Categories */

  const configured = event.ticketTiers?.length
    ? event.ticketTiers
    : [
        createTier(
          `${event.id}-GENERAL`,
          "General Admission",
          event.price,
          event.capacity
        ),
      ];

  for (const tier of configured) {
    tiers.set(
      tier.id,

      row(
        tier.id,
        tier.name,
        capacityOf(tier.capacity)
      )
    );
  }

  /* Venue Zones */

  const configuredZones =
    event.bookingZones ??
    publicEvent?.bookingZones ??
    [];

  for (const zone of configuredZones) {
    zones.set(
      zone.id,

      row(
        zone.id,
        zone.name,
        capacityOf(zone.capacity)
      )
    );
  }

  /* Sales and Booking Totals */

  const sales: Record<string, number> =
    Object.create(null);

  let ticketsBooked = 0;
  let unallocatedTickets = 0;
  let incompleteBookings = 0;
  let unallocatedZoneTickets = 0;

  /* Process Booking Records */

  for (const booking of bookings) {
    ticketsBooked += booking.quantity;

    addMoney(
      sales,
      booking.currency,
      booking.subtotal
    );

    const allocation =
      resolveBookingTicketAllocations(
        booking
      );

    const invalidAllocation =
      !allocation.complete ||
      allocation.source === "legacy" ||
      allocation.lines.some(
        (line) =>
          !Number.isInteger(line.quantity) ||
          line.quantity <= 0 ||
          !Number.isFinite(line.subtotal) ||
          line.subtotal < 0
      );

    if (invalidAllocation) {
      incompleteBookings++;

      unallocatedTickets +=
        booking.quantity;

      unallocatedZoneTickets +=
        booking.quantity;

      continue;
    }

    /* Process Ticket Allocations */

    for (const line of allocation.lines) {
      const tier = tiers.get(
        line.tierId
      );

      if (tier) {
        tier.booked += line.quantity;

        addMoney(
          tier.sales,
          booking.currency,
          line.subtotal
        );
      } else {
        unallocatedTickets +=
          line.quantity;
      }

      /* Process Venue Zone Allocations */

      const zoneId =
        line.zoneId ?? booking.zoneId;

      const zone = zoneId
        ? zones.get(zoneId)
        : undefined;

      if (zone) {
        zone.booked += line.quantity;

        addMoney(
          zone.sales,
          booking.currency,
          line.subtotal
        );
      } else {
        unallocatedZoneTickets +=
          line.quantity;
      }
    }
  }

  /* Remaining Category Capacity */

  for (const tier of tiers.values()) {
    tier.remaining =
      tier.capacity === null ||
      unallocatedTickets > 0
        ? null
        : Math.max(
            0,
            tier.capacity - tier.booked
          );
  }

  /* Remaining Venue Zone Capacity */

  for (const zone of zones.values()) {
    zone.remaining =
      zone.capacity === null ||
      unallocatedZoneTickets > 0
        ? null
        : Math.max(
            0,
            zone.capacity - zone.booked
          );
  }

  /* Total Event Capacity */

  const capacity = capacityOf(
    event.capacity
  );

  const remaining =
    capacity === null
      ? null
      : Math.max(
          0,
          capacity - ticketsBooked
        );

  /* Final Event Report */

  return {
    event,
    bookings,

    bookingCount: bookings.length,
    ticketsBooked,

    capacity,
    remaining,

    sales,

    categories: [...tiers.values()],
    zones: [...zones.values()],

    unallocatedTickets,
    unallocatedZoneTickets,
    incompleteBookings,
  };
}

/* ==========================================================
   ORGANIZER EVENT REPORT TYPE
   ========================================================== */

export type OrganizerEventReport =
  ReturnType<typeof report>;

/* ==========================================================
   FETCH ORGANIZER DASHBOARD DATA
   ========================================================== */

export function getOrganizerData() {
  /* Current Organizer Session */

  const session = getOrganizerSession();

  /* Current Organizer Profile */

  const profile = session
    ? getOrganizerProfile()
    : null;

  /* Read Available Events */

  const allEvents = session
    ? readEvents()
    : [];

  const publicEvents = session
    ? getPublicEvents()
    : [];

  /* Read Demo Booking Records */

  const bookings = session
    ? getAllDemoBookings().filter(
        (booking) =>
          booking.bookingStatus ===
          "demo-confirmed"
      )
    : [];

  /* Filter Assigned Events */

  const assigned = allEvents.filter(
    (event) =>
      event.organizerId === session?.id
  );

  /* Generate Assigned Event Reports */

  const reports = assigned.map((event) => {
    const publicEvent = publicEvents.find(
      (item) =>
        item.adminEventId === event.id &&
        (
          !item.organizerId ||
          item.organizerId ===
            event.organizerId
        )
    );

    /* Match Booking Records */

    const matched = bookings.filter(
      (booking) => {
        if (booking.adminEventId) {
          return (
            booking.adminEventId ===
            event.id
          );
        }

        if (!booking.eventId) {
          return false;
        }

        const matchesAdminEvent =
          allEvents.some(
            (other) =>
              other.id === booking.eventId
          );

        if (matchesAdminEvent) {
          return (
            booking.eventId === event.id
          );
        }

        return Boolean(
          publicEvent &&
          booking.eventId === publicEvent.id &&
          publicEvents.filter(
            (other) =>
              other.id === publicEvent.id
          ).length === 1
        );
      }
    );

    return report(
      event,
      matched,
      publicEvent
    );
  });

  /* Calculate Currency-Wise Sales */

  const sales: Record<string, number> =
    Object.create(null);

  for (const eventReport of reports) {
    for (const [currency, amount] of
      Object.entries(eventReport.sales)) {
      addMoney(
        sales,
        currency,
        amount
      );
    }
  }

  /* Final Dashboard Data */

  return {
    session,
    profile,

    events: reports,

    totalEvents: reports.length,

    totalBookings: reports.reduce(
      (sum, eventReport) =>
        sum + eventReport.bookingCount,
      0
    ),

    totalTickets: reports.reduce(
      (sum, eventReport) =>
        sum + eventReport.ticketsBooked,
      0
    ),

    sales,
  };
}

/* ==========================================================
   ORGANIZER DASHBOARD DATA TYPE
   ========================================================== */

export type OrganizerDashboardData =
  ReturnType<typeof getOrganizerData>;

/* ==========================================================
   REACTIVE ORGANIZER DATA HOOK
   ========================================================== */

export function useOrganizerData() {
  const [data, setData] = useState(
    getOrganizerData
  );

  useEffect(() => {
    /* Refresh Organizer Information */

    const refresh = () => {
      setData(getOrganizerData());
    };

    /* Monitor Organizer Session */

    const unsubscribe =
      subscribeOrganizerSession(refresh);

    /* Monitor Data Changes */

    const events = [
      ADMIN_DATA_CHANGE_EVENT,
      BOOKINGS_CHANGE_EVENT,
      "storage",
      "focus",
    ];

    for (const event of events) {
      window.addEventListener(
        event,
        refresh
      );
    }

    /* Initial Data Refresh */

    refresh();

    /* Cleanup Event Listeners */

    return () => {
      unsubscribe();

      for (const event of events) {
        window.removeEventListener(
          event,
          refresh
        );
      }
    };
  }, []);

  return data;
}