import {
  useEffect,
  useLayoutEffect,
  useRef,
  useId,
  Children,
  isValidElement,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Search,
  ImagePlus,
  Info,
  Map,
  Plus,
  Save,
  Ticket,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { createPortal } from "react-dom";
import "./EventForm.css";
import { isValidStadiumConfig, type EventStadiumConfig, type EventBookingZone, type VenueSport, type VenueLayoutType, type VenueMapSection } from "@/data/events";

/* ==========================================================
   VIZHATICKETS — ADVANCED EVENT FORM
   International Country Support
   Premium Cream / Gold / Charcoal Design
   ========================================================== */

export type EventPublicationStatus = "Draft" | "Published";

export type VenueAdmissionType =
  | "general"
  | "zones"
  | "reserved"
  | "stadium";

export interface EventTicketTier {
  id: string;
  name: string;
  price: number;
  capacity: number;
  maxPerBooking: number;
  description: string;
  enabled: boolean;
}

export interface EventArtist {
  id: string;
  name: string;
  role?: string;
  imageUrl?: string;
}

export interface AdvancedEvent {
  id: string;
  title: string;
  category: string;
  description: string;
  organizerId: string;
  artists?: EventArtist[];

  country: string;
  city: string;
  venue: string;
  date: string;
  time: string;
  endDate: string;
  endTime: string;

  currency: string;
  ticketTiers: EventTicketTier[];

  admissionType: VenueAdmissionType;
  stadiumConfig?: EventStadiumConfig;
  bookingZones?: EventBookingZone[];
  stagePosition: string;
  venueNotes: string;

  imageUrl: string;
  venueLayoutImage: string;

  salesStart: string;
  salesEnd: string;
  refundPolicy: string;
  terms: string;
  bookingEnabled: boolean;

  status: EventPublicationStatus;
  createdAt: string;

  price: number;
  capacity: number;
}

export interface EventOrganizerOption {
  id: string;
  name: string;
}

interface EventFormProps {
  initialEvent?: Partial<AdvancedEvent> | null;
  organizers: EventOrganizerOption[];
  onSave: (event: AdvancedEvent) => void | boolean;
  onClose: () => void;
}

type EventDraft = Omit<
  AdvancedEvent,
  "id" | "createdAt" | "price" | "capacity" | "artists"
> & { artists: EventArtist[] };

/* ==========================================================
   OPTIONS
   ========================================================== */

const CATEGORIES = [
  "Concerts",
  "Cultural",
  "Comedy",
  "Theatre",
  "Festivals",
  "Education",
  "Workshops",
  "Sports",
  "Others",
];

const CURRENCIES = [
  "LKR",
  "USD",
  "GBP",
  "EUR",
  "CHF",
  "INR",
  "CAD",
  "AUD",
  "SGD",
  "AED",
  "JPY",
  "CNY",
  "MYR",
  "THB",
  "NZD",
  "ZAR",
];

const COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Cape Verde",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Ivory Coast",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Republic of the Congo",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

const STEPS = [
  "Event Details",
  "Date & Location",
  "Ticket Categories",
  "Venue & Seating",
  "Booking Settings",
  "Review & Publish",
];

const MAX_IMAGE_SIZE = 1024 * 1024;

/* ==========================================================
   HELPERS
   ========================================================== */

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function blankTier(): EventTicketTier {
  return {
    id: newId("TIER"),
    name: "",
    price: 0,
    capacity: 100,
    maxPerBooking: 10,
    description: "",
    enabled: true,
  };
}

function makeDraft(
  initial?: Partial<AdvancedEvent> | null
): EventDraft {
  return {
    title: initial?.title ?? "",
    category: initial?.category ?? "Concerts",
    description: initial?.description ?? "",
    organizerId: initial?.organizerId ?? "",
    artists: (initial?.artists ?? []).map((artist) => ({ ...artist })),

    country: initial?.country ?? "Sri Lanka",
    city: initial?.city ?? "",
    venue: initial?.venue ?? "",
    date: initial?.date ?? "",
    time: initial?.time ?? "",
    endDate: initial?.endDate ?? "",
    endTime: initial?.endTime ?? "",

    currency: initial?.currency ?? "LKR",

    ticketTiers: initial?.ticketTiers?.length
      ? initial.ticketTiers.map((tier) => ({ ...tier }))
      : [
          {
            ...blankTier(),
            price: initial?.price ?? 0,
            capacity: initial?.capacity ?? 100,
            name: "General Admission",
          },
        ],

    admissionType: initial?.admissionType ?? "general",
    stadiumConfig: initial?.stadiumConfig ? structuredClone(initial.stadiumConfig) : undefined,
    bookingZones: structuredClone(initial?.bookingZones ?? []),
    stagePosition: initial?.stagePosition ?? "",
    venueNotes: initial?.venueNotes ?? "",

    imageUrl: initial?.imageUrl ?? "",
    venueLayoutImage: initial?.venueLayoutImage ?? "",

    salesStart: initial?.salesStart ?? "",
    salesEnd: initial?.salesEnd ?? "",
    refundPolicy: initial?.refundPolicy ?? "",
    terms: initial?.terms ?? "",
    bookingEnabled: initial?.bookingEnabled ?? true,

    status: initial?.status ?? "Draft",
  };
}

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read the image."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Unable to read the image."));
    };

    reader.readAsDataURL(file);
  });
}

function validateImage(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  ) {
    throw new Error("Please select a JPG, PNG or WebP image.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(
      "Each image must be under 1 MB for local preview."
    );
  }
}

function currencyAmount(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

/* ==========================================================
   REUSABLE FORM COMPONENTS
   ========================================================== */

function Field({
  label,
  children,
  required = false,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
}) {
  const Wrapper = isValidElement(children) && children.type === SelectControl ? "div" : "label";
  return (
    <Wrapper className="vef-field">
      <span>
        {label}
        {required && <b> *</b>}
      </span>
      {children}
    </Wrapper>
  );
}

const countryFlags: Record<string, string> = {
  "Afghanistan": "🇦🇫",
  "Albania": "🇦🇱",
  "Algeria": "🇩🇿",
  "Andorra": "🇦🇩",
  "Angola": "🇦🇴",
  "Antigua and Barbuda": "🇦🇬",
  "Argentina": "🇦🇷",
  "Armenia": "🇦🇲",
  "Australia": "🇦🇺",
  "Austria": "🇦🇹",
  "Azerbaijan": "🇦🇿",
  "Bahamas": "🇧🇸",
  "Bahrain": "🇧🇭",
  "Bangladesh": "🇧🇩",
  "Barbados": "🇧🇧",
  "Belarus": "🇧🇾",
  "Belgium": "🇧🇪",
  "Belize": "🇧🇿",
  "Benin": "🇧🇯",
  "Bhutan": "🇧🇹",
  "Bolivia": "🇧🇴",
  "Bosnia and Herzegovina": "🇧🇦",
  "Botswana": "🇧🇼",
  "Brazil": "🇧🇷",
  "Brunei": "🇧🇳",
  "Bulgaria": "🇧🇬",
  "Burkina Faso": "🇧🇫",
  "Burundi": "🇧🇮",
  "Cambodia": "🇰🇭",
  "Cameroon": "🇨🇲",
  "Canada": "🇨🇦",
  "Cape Verde": "🇨🇻",
  "Central African Republic": "🇨🇫",
  "Chad": "🇹🇩",
  "Chile": "🇨🇱",
  "China": "🇨🇳",
  "Colombia": "🇨🇴",
  "Comoros": "🇰🇲",
  "Costa Rica": "🇨🇷",
  "Croatia": "🇭🇷",
  "Cuba": "🇨🇺",
  "Cyprus": "🇨🇾",
  "Czechia": "🇨🇿",
  "Democratic Republic of the Congo": "🇨🇩",
  "Denmark": "🇩🇰",
  "Djibouti": "🇩🇯",
  "Dominica": "🇩🇲",
  "Dominican Republic": "🇩🇴",
  "Ecuador": "🇪🇨",
  "Egypt": "🇪🇬",
  "El Salvador": "🇸🇻",
  "Equatorial Guinea": "🇬🇶",
  "Eritrea": "🇪🇷",
  "Estonia": "🇪🇪",
  "Eswatini": "🇸🇿",
  "Ethiopia": "🇪🇹",
  "Fiji": "🇫🇯",
  "Finland": "🇫🇮",
  "France": "🇫🇷",
  "Gabon": "🇬🇦",
  "Gambia": "🇬🇲",
  "Georgia": "🇬🇪",
  "Germany": "🇩🇪",
  "Ghana": "🇬🇭",
  "Greece": "🇬🇷",
  "Grenada": "🇬🇩",
  "Guatemala": "🇬🇹",
  "Guinea": "🇬🇳",
  "Guinea-Bissau": "🇬🇼",
  "Guyana": "🇬🇾",
  "Haiti": "🇭🇹",
  "Honduras": "🇭🇳",
  "Hungary": "🇭🇺",
  "Iceland": "🇮🇸",
  "India": "🇮🇳",
  "Indonesia": "🇮🇩",
  "Iran": "🇮🇷",
  "Iraq": "🇮🇶",
  "Ireland": "🇮🇪",
  "Israel": "🇮🇱",
  "Italy": "🇮🇹",
  "Ivory Coast": "🇨🇮",
  "Jamaica": "🇯🇲",
  "Japan": "🇯🇵",
  "Jordan": "🇯🇴",
  "Kazakhstan": "🇰🇿",
  "Kenya": "🇰🇪",
  "Kiribati": "🇰🇮",
  "Kosovo": "🇽🇰",
  "Kuwait": "🇰🇼",
  "Kyrgyzstan": "🇰🇬",
  "Laos": "🇱🇦",
  "Latvia": "🇱🇻",
  "Lebanon": "🇱🇧",
  "Lesotho": "🇱🇸",
  "Liberia": "🇱🇷",
  "Libya": "🇱🇾",
  "Liechtenstein": "🇱🇮",
  "Lithuania": "🇱🇹",
  "Luxembourg": "🇱🇺",
  "Madagascar": "🇲🇬",
  "Malawi": "🇲🇼",
  "Malaysia": "🇲🇾",
  "Maldives": "🇲🇻",
  "Mali": "🇲🇱",
  "Malta": "🇲🇹",
  "Marshall Islands": "🇲🇭",
  "Mauritania": "🇲🇷",
  "Mauritius": "🇲🇺",
  "Mexico": "🇲🇽",
  "Micronesia": "🇫🇲",
  "Moldova": "🇲🇩",
  "Monaco": "🇲🇨",
  "Mongolia": "🇲🇳",
  "Montenegro": "🇲🇪",
  "Morocco": "🇲🇦",
  "Mozambique": "🇲🇿",
  "Myanmar": "🇲🇲",
  "Namibia": "🇳🇦",
  "Nauru": "🇳🇷",
  "Nepal": "🇳🇵",
  "Netherlands": "🇳🇱",
  "New Zealand": "🇳🇿",
  "Nicaragua": "🇳🇮",
  "Niger": "🇳🇪",
  "Nigeria": "🇳🇬",
  "North Korea": "🇰🇵",
  "North Macedonia": "🇲🇰",
  "Norway": "🇳🇴",
  "Oman": "🇴🇲",
  "Pakistan": "🇵🇰",
  "Palau": "🇵🇼",
  "Palestine": "🇵🇸",
  "Panama": "🇵🇦",
  "Papua New Guinea": "🇵🇬",
  "Paraguay": "🇵🇾",
  "Peru": "🇵🇪",
  "Philippines": "🇵🇭",
  "Poland": "🇵🇱",
  "Portugal": "🇵🇹",
  "Qatar": "🇶🇦",
  "Republic of the Congo": "🇨🇬",
  "Romania": "🇷🇴",
  "Russia": "🇷🇺",
  "Rwanda": "🇷🇼",
  "Saint Kitts and Nevis": "🇰🇳",
  "Saint Lucia": "🇱🇨",
  "Saint Vincent and the Grenadines": "🇻🇨",
  "Samoa": "🇼🇸",
  "San Marino": "🇸🇲",
  "Sao Tome and Principe": "🇸🇹",
  "Saudi Arabia": "🇸🇦",
  "Senegal": "🇸🇳",
  "Serbia": "🇷🇸",
  "Seychelles": "🇸🇨",
  "Sierra Leone": "🇸🇱",
  "Singapore": "🇸🇬",
  "Slovakia": "🇸🇰",
  "Slovenia": "🇸🇮",
  "Solomon Islands": "🇸🇧",
  "Somalia": "🇸🇴",
  "South Africa": "🇿🇦",
  "South Korea": "🇰🇷",
  "South Sudan": "🇸🇸",
  "Spain": "🇪🇸",
  "Sri Lanka": "🇱🇰",
  "Sudan": "🇸🇩",
  "Suriname": "🇸🇷",
  "Sweden": "🇸🇪",
  "Switzerland": "🇨🇭",
  "Syria": "🇸🇾",
  "Taiwan": "🇹🇼",
  "Tajikistan": "🇹🇯",
  "Tanzania": "🇹🇿",
  "Thailand": "🇹🇭",
  "Timor-Leste": "🇹🇱",
  "Togo": "🇹🇬",
  "Tonga": "🇹🇴",
  "Trinidad and Tobago": "🇹🇹",
  "Tunisia": "🇹🇳",
  "Turkey": "🇹🇷",
  "Turkmenistan": "🇹🇲",
  "Tuvalu": "🇹🇻",
  "Uganda": "🇺🇬",
  "Ukraine": "🇺🇦",
  "United Arab Emirates": "🇦🇪",
  "United Kingdom": "🇬🇧",
  "United States": "🇺🇸",
  "Uruguay": "🇺🇾",
  "Uzbekistan": "🇺🇿",
  "Vanuatu": "🇻🇺",
  "Vatican City": "🇻🇦",
  "Venezuela": "🇻🇪",
  "Vietnam": "🇻🇳",
  "Yemen": "🇾🇪",
  "Zambia": "🇿🇲",
  "Zimbabwe": "🇿🇼"
};

/* Shared custom dropdown — rendered outside the scrolling form. */
function SelectControl({ value, onChange, children, ariaLabel }: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: 300 });
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useId();
  const options: { value: string; label: string }[] = [];
  function collect(nodes: ReactNode) {
    Children.forEach(nodes, (node) => {
      if (!isValidElement<{ value?: string; children?: ReactNode }>(node)) return;
      if (node.type === "option") options.push({ value: String(node.props.value ?? ""), label: String(node.props.children ?? "") });
      else collect(node.props.children);
    });
  }
  collect(children);
  const searchable = /category|organizer|country|currency/i.test(ariaLabel);
  const filtered = options.filter((option) => `${option.label} ${option.value}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = options.find((option) => option.value === value);
  const symbol = (label: string) => {
    if (/country/i.test(ariaLabel)) return countryFlags[label] ?? "🌐";
    if (/currency/i.test(ariaLabel)) return "¤";
    if (/organizer/i.test(ariaLabel)) return "◉";
    if (/stage/i.test(ariaLabel)) return ({ Top: "↑", Bottom: "↓", Left: "←", Right: "→", Center: "⊙" } as Record<string,string>)[label] ?? "–";
    if (/seating/i.test(ariaLabel)) return "▦";
    return ({ Concerts: "♫", Cultural: "✦", Comedy: "☺", Theatre: "◈", Festivals: "✧", Education: "▤", Workshops: "⚒", Sports: "★" } as Record<string,string>)[label] ?? "◇";
  };
  const close = (restore = false) => { setOpen(false); if (restore) trigger.current?.focus(); };
  const choose = (next: string) => { onChange(next); close(true); };
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = trigger.current?.getBoundingClientRect();
      if (!r) return;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const below = viewportHeight - r.bottom - 14;
      const width = Math.min(r.width, window.innerWidth - 24);
      setPosition({ left: Math.max(12, Math.min(r.left, window.innerWidth - width - 12)), top: r.bottom + 6, width, maxHeight: Math.max(0, Math.min(320, below)) });
    };
    const body = trigger.current?.closest<HTMLElement>(".vef-body");
    const rect = trigger.current?.getBoundingClientRect();
    if (body && rect) {
      const available = window.innerHeight - rect.bottom - 14;
      const needed = Math.min(320, options.length * 46 + (searchable ? 54 : 14));
      if (available < needed) {
        body.scrollTop += needed - available;
      }
    }
    place();
    const outside = (e: PointerEvent) => { if (!trigger.current?.contains(e.target as Node) && !panel.current?.contains(e.target as Node)) setOpen(false); };
    const scroll = (e: Event) => { if (!panel.current?.contains(e.target as Node)) place(); };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    window.addEventListener("scroll", scroll, true);
    if (searchable) search.current?.focus({ preventScroll: true }); else panel.current?.focus({ preventScroll: true });
    return () => { document.removeEventListener("pointerdown", outside); window.removeEventListener("resize", place); window.visualViewport?.removeEventListener("resize", place); window.removeEventListener("scroll", scroll, true); };
  }, [open, searchable, options.length]);
  useEffect(() => { if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active, open, id]);
  const show = () => { setQuery(""); setActive(Math.max(0, options.findIndex(o => o.value === value))); setOpen(true); };
  return <div className="vef-select-wrap">
    <button ref={trigger} type="button" className="vef-select-trigger" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => open ? close() : show()} onKeyDown={e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}>
      <span className="vef-select-symbol" aria-hidden="true">{symbol(selected?.label ?? "")}</span><span className="vef-select-value">{selected?.label ?? value ?? ariaLabel}</span><ChevronDown size={17} className={open ? "vef-chevron-open" : ""} />
    </button>
    {open && createPortal(<div ref={panel} className="vef-select-panel" style={position} tabIndex={-1} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== trigger.current) close(); }} onKeyDown={e => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setActive(i => Math.max(0, Math.min(filtered.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))); }
      else if (e.key === "Enter") { e.preventDefault(); if (filtered[active]) choose(filtered[active].value); }
      else if (e.key === "Tab") { close(true); }
    }}>
      {searchable && <div className="vef-select-search"><Search size={16}/><input ref={search} aria-label={`Search ${ariaLabel}`} placeholder="Search options..." value={query} onChange={e => { setQuery(e.target.value); setActive(0); }} /></div>}
      <div id={id} role="listbox" aria-label={ariaLabel} className="vef-select-options">
        {filtered.map((option, i) => <div key={option.value} id={`${id}-${i}`} role="option" aria-selected={option.value === value} className={`vef-select-option ${option.value === value ? "is-selected" : ""} ${active === i ? "is-active" : ""}`} onPointerMove={() => setActive(i)} onMouseDown={e => e.preventDefault()} onClick={() => choose(option.value)}><span className="vef-select-symbol" aria-hidden="true">{symbol(option.label)}</span><span>{option.label}</span>{option.value === value && <Check size={16} />}</div>)}
        {!filtered.length && <div className="vef-select-empty">No matching options</div>}
      </div>
    </div>, document.body)}
  </div>;
}

/* ==========================================================
   MAIN EVENT FORM
   ========================================================== */

export default function EventForm({
  initialEvent,
  organizers,
  onSave,
  onClose,
}: EventFormProps) {
  const [draft, setDraft] = useState<EventDraft>(
    () => makeDraft(initialEvent)
  );

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const update = <K extends keyof EventDraft>(
    key: K,
    value: EventDraft[K]
  ) => {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  };

  const updateTier = (
    id: string,
    patch: Partial<EventTicketTier>
  ) => {
    setDraft((current) => ({
      ...current,
      ticketTiers: current.ticketTiers.map((tier) =>
        tier.id === id ? { ...tier, ...patch } : tier
      ),
    }));

    setError("");
  };

  const removeTier = (id: string) => {
    setDraft((current) => {
      if (current.ticketTiers.length <= 1) {
        return current;
      }

      return {
        ...current,
        ticketTiers: current.ticketTiers.filter(
          (tier) => tier.id !== id
        ),
      };
    });

    setError("");
  };

  const addTier = () => {
    setDraft((current) => ({
      ...current,
      ticketTiers: [
        ...current.ticketTiers,
        blankTier(),
      ],
    }));

    setError("");
  };

  const addArtist = () => {
    setDraft((current) => ({ ...current, artists: [...current.artists, { id: newId("ARTIST"), name: "", role: "", imageUrl: "" }] }));
    setError("");
  };

  const updateArtist = (id: string, patch: Partial<EventArtist>) => {
    setDraft((current) => ({ ...current, artists: current.artists.map((artist) => artist.id === id ? { ...artist, ...patch } : artist) }));
    setError("");
  };

  const removeArtist = (id: string) => {
    setDraft((current) => ({ ...current, artists: current.artists.filter((artist) => artist.id !== id) }));
    setError("");
  };

  const uploadArtistImage = async (event: ChangeEvent<HTMLInputElement>, id: string) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      validateImage(file);
      updateArtist(id, { imageUrl: await readImage(file) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Artist image upload failed.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const uploadImage = async (
    event: ChangeEvent<HTMLInputElement>,
    field: "imageUrl" | "venueLayoutImage"
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");

    try {
      validateImage(file);

      const image = await readImage(file);

      update(field, image);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const stadium = draft.stadiumConfig ?? { id: "", sport: "cricket" as VenueSport, layout: "oval" as VenueLayoutType, demo: true, sections: [] };
  const zones = draft.bookingZones ?? [];
  const patchStadium = (patch: Partial<EventStadiumConfig>) => update("stadiumConfig", { ...stadium, id: stadium.id || newId("MAP"), ...patch });
  const patchZone = (id: string, patch: Partial<EventBookingZone>) => update("bookingZones", zones.map(z => z.id === id ? { ...z, ...patch } : z));
  const patchSection = (id: string, patch: Partial<VenueMapSection>) => patchStadium({ sections: stadium.sections.map(s => s.id === id ? { ...s, ...patch } : s) });
  const addSection = () => {
    const tier = draft.ticketTiers.find(t => t.enabled);
    if (!tier) { setError("Enable a ticket category first."); return; }
    const zoneId = newId("ZONE");
    const section = { id: newId("SECTION"), zoneId, points: [{x:100,y:100},{x:350,y:100},{x:350,y:250},{x:100,y:250}], labelPosition: {x:225,y:175} };
    setDraft(d => ({ ...d, bookingZones: [...(d.bookingZones ?? []), { id: zoneId, name: `Stand ${zones.length + 1}`, ticketTierId: tier.id, capacity: 1, color: "#c58b30", available: true, demo: true }], stadiumConfig: { ...stadium, id: stadium.id || newId("MAP"), sections: [...stadium.sections, section] } }));
    setError("");
  };
  const removeSection = (section: VenueMapSection) => {
    const sections = stadium.sections.filter(s => s.id !== section.id);
    setDraft(d => ({ ...d, stadiumConfig: { ...stadium, sections }, bookingZones: (d.bookingZones ?? []).filter(z => z.id !== section.zoneId || sections.some(s => s.zoneId === z.id)) }));
  };

  /* ========================================================
     TICKET CALCULATIONS
     ======================================================== */

  const enabledTiers = draft.ticketTiers.filter(
    (tier) => tier.enabled
  );

  const totalCapacity = enabledTiers.reduce(
    (total, tier) => total + tier.capacity,
    0
  );

  const minimumPrice = enabledTiers.length
    ? Math.min(...enabledTiers.map((tier) => tier.price))
    : 0;

  /* ========================================================
     VALIDATION
     ======================================================== */

  const validateStep = (index: number): string => {
    if (index === 0) {
      if (!draft.title.trim()) {
        return "Enter the event title.";
      }

      if (!draft.organizerId) {
        return "Select an organizer.";
      }

      if (draft.artists.some((artist) => !artist.name.trim())) {
        return "Enter a name for every artist or remove the empty artist.";
      }

      if (!draft.description.trim()) {
        return "Enter the event description.";
      }
    }

    if (index === 1) {
      if (!draft.country.trim() || !draft.city.trim()) {
        return "Select the country and enter the city.";
      }

      if (!draft.venue.trim()) {
        return "Enter the venue.";
      }

      if (!draft.date || !draft.time) {
        return "Select the event date and start time.";
      }

      if (draft.endDate && draft.endDate < draft.date) {
        return "End date cannot be before the start date.";
      }

      if (
        draft.endDate === draft.date &&
        draft.endTime &&
        draft.endTime <= draft.time
      ) {
        return "End time must be after start time.";
      }
    }

    if (index === 2) {
      if (!enabledTiers.length) {
        return "Enable at least one ticket category.";
      }

      const names = new Set<string>();

      for (const tier of draft.ticketTiers) {
        if (!tier.name.trim()) {
          return "Enter a name for every ticket category.";
        }

        const normalized = tier.name.trim().toLowerCase();

        if (names.has(normalized)) {
          return "Ticket category names must be unique.";
        }

        names.add(normalized);

        if (
          !Number.isFinite(tier.price) ||
          tier.price < 0
        ) {
          return "Enter a valid ticket price.";
        }

        if (
          !Number.isInteger(tier.capacity) ||
          tier.capacity < 1
        ) {
          return "Each category needs a valid capacity.";
        }

        if (
          !Number.isInteger(tier.maxPerBooking) ||
          tier.maxPerBooking < 1 ||
          tier.maxPerBooking > tier.capacity
        ) {
          return "The booking limit must be between 1 and the category capacity.";
        }
      }
    }

    if (index === 3 && draft.admissionType === "stadium") {
      if (!isValidStadiumConfig(draft.stadiumConfig, zones)) return "Add at least one valid stadium section.";
      for (const z of zones) {
        if (!z.name.trim() || !Number.isInteger(z.capacity) || (z.capacity ?? 0) < 1 || !enabledTiers.some(t => t.id === z.ticketTierId)) return "Every stand needs a name, positive capacity and enabled ticket category.";
      }
      for (const t of enabledTiers) {
        if (zones.filter(z => z.ticketTierId === t.id).reduce((n,z) => n + (z.capacity ?? 0), 0) !== t.capacity) return `Stand capacities for ${t.name} must equal its ticket category capacity.`;
      }
    }
    if (index === 4) {
      if (
        draft.salesStart &&
        draft.salesEnd &&
        draft.salesStart > draft.salesEnd
      ) {
        return "Ticket sales must end after they begin.";
      }

      if (
        draft.salesEnd &&
        draft.date &&
        draft.salesEnd > `${draft.date}T${draft.time || "00:00"}`
      ) {
        return "Sales must close no later than the event start.";
      }

      if (!draft.refundPolicy.trim()) {
        return "Enter the event refund policy.";
      }

      if (!draft.terms.trim()) {
        return "Enter the event terms and conditions.";
      }
    }

    return "";
  };

  const validateAll = (): string => {
    for (const index of [0, 1, 2, 3, 4]) {
      const message = validateStep(index);

      if (message) {
        setStep(index);
        return message;
      }
    }

    return "";
  };

  const next = () => {
    const message = validateStep(step);

    if (message) {
      setError(message);
      return;
    }

    setError("");

    setStep((current) => Math.min(current + 1, 5));
  };

  /* ========================================================
     SAVE / PUBLISH
     ======================================================== */

  const save = async (status: EventPublicationStatus) => {
    if (saving || uploading) return;

    if (status === "Published") {
      const validationError = validateAll();

      if (validationError) {
        setError(validationError);
        return;
      }

      if (!draft.bookingEnabled) {
        setError(
          "Enable ticket bookings before publishing this event."
        );
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const record: AdvancedEvent = {
        ...draft,
        stadiumConfig: draft.admissionType === "stadium" && draft.stadiumConfig ? { ...draft.stadiumConfig, mapImage: draft.venueLayoutImage || undefined } : undefined,
        bookingZones: draft.admissionType === "stadium" || draft.admissionType === "zones" || draft.admissionType === "reserved" ? draft.bookingZones?.length ? draft.bookingZones : undefined : undefined,
        status,
        id: initialEvent?.id ?? newId("EVT"),
        createdAt:
          initialEvent?.createdAt ?? new Date().toISOString(),
        price: minimumPrice,
        capacity: totalCapacity,
        artists: draft.artists.map((artist) => ({ ...artist, name: artist.name.trim(), role: artist.role?.trim() ?? "" })),
        ticketTiers: draft.ticketTiers.map((tier) => ({
          ...tier,
          name: tier.name.trim(),
          description: tier.description.trim(),
        })),
      };

      const result = await Promise.resolve(onSave(record));

      if (result === false) {
        setError(
          "The event could not be saved. Check available browser storage."
        );
        return;
      }

      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ========================================================
     STEP CONTENT
     ======================================================== */

  const stepContent = () => {
    switch (step) {
      /* ----------------------------------------------------
         STEP 1 — EVENT DETAILS
         ---------------------------------------------------- */

      case 0:
        return (
          <div className="vef-grid">
            <Field label="Event Name" required>
              <input
                value={draft.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="Enter event title"
                maxLength={180}
              />
            </Field>

            <Field label="Event Category" required>
              <SelectControl
                value={draft.category}
                onChange={(value) => update("category", value)}
                ariaLabel="Event category"
              >
                {CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </SelectControl>
            </Field>

            <Field label="Event Organizer" required>
              <SelectControl
                value={draft.organizerId}
                onChange={(value) => update("organizerId", value)}
                ariaLabel="Event organizer"
              >
                <option value="">Select organizer</option>

                {organizers.map((organizer) => (
                  <option key={organizer.id} value={organizer.id}>
                    {organizer.name}
                  </option>
                ))}
              </SelectControl>
            </Field>

            <div className="vef-wide">
              <Field label="Event Description" required>
                <textarea
                  rows={5}
                  value={draft.description}
                  onChange={(e) =>
                    update("description", e.target.value)
                  }
                  placeholder="Describe the event, attractions, performers and experience..."
                />
              </Field>
            </div>

            <div className="vef-wide">
              <Field label="Event Banner Upload">
                <label className="vef-upload">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      void uploadImage(e, "imageUrl")
                    }
                    disabled={uploading}
                  />

                  <ImagePlus size={27} />

                  <strong>Choose Event Banner</strong>

                  <small>
                    JPG, PNG, WebP — maximum 1 MB for local preview
                  </small>
                </label>
              </Field>

              {draft.imageUrl && (
                <div className="vef-image-preview">
                  <img
                    src={draft.imageUrl}
                    alt="Event banner preview"
                  />

                  <button
                    type="button"
                    onClick={() => update("imageUrl", "")}
                  >
                    <Trash2 size={15} />
                    Remove Banner
                  </button>
                </div>
              )}
            </div>
            <div className="vef-wide vef-tickets">
              <div className="vef-section-head" style={{ flexWrap: "wrap", gap: 12 }}>
                <div><h3>Artists &amp; Performers</h3><p>Add optional artist photos, names and roles.</p></div>
                <button type="button" className="vef-add-btn" onClick={addArtist} disabled={uploading || saving}><Plus size={16} /> Add Artist</button>
              </div>
              {!draft.artists.length && <p>No artists added yet.</p>}
              {draft.artists.map((artist, index) => (
                <div className="vef-tier" key={artist.id}>
                  <div className="vef-tier-head">
                    <strong>Artist {index + 1}</strong>
                    <button type="button" className="vef-remove" disabled={uploading || saving} onClick={() => removeArtist(artist.id)} aria-label={`Remove artist ${index + 1}`}><Trash2 size={17} /></button>
                  </div>
                  <div className="vef-grid">
                    <Field label="Artist Name" required><input value={artist.name} maxLength={120} onChange={(e) => updateArtist(artist.id, { name: e.target.value })} placeholder="Artist name" /></Field>
                    <Field label="Role / Designation"><input value={artist.role ?? ""} maxLength={120} onChange={(e) => updateArtist(artist.id, { role: e.target.value })} placeholder="Singer, Music Director..." /></Field>
                    <div className="vef-wide">
                      <label className="vef-upload">
                        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading || saving} onChange={(e) => void uploadArtistImage(e, artist.id)} aria-label={`Upload photo for artist ${index + 1}`} />
                        <ImagePlus size={27} /><strong>{artist.imageUrl ? "Replace Artist Photo" : "Choose Artist Photo"}</strong><small>JPG, PNG, WebP — maximum 1 MB</small>
                      </label>
                      {artist.imageUrl && <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
                        <img src={artist.imageUrl} alt={artist.name || "Artist preview"} style={{ width: 88, height: 88, borderRadius: "50%", objectFit: "cover" }} />
                        <button type="button" className="vef-btn vef-btn-outline" disabled={uploading || saving} onClick={() => updateArtist(artist.id, { imageUrl: "" })}><Trash2 size={15} /> Remove Photo</button>
                      </div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      /* ----------------------------------------------------
         STEP 2 — DATE & LOCATION
         ---------------------------------------------------- */

      case 1:
        return (
          <div className="vef-grid">
            <Field label="Country" required>
              <SelectControl
                value={draft.country}
                onChange={(value) => update("country", value)}
                ariaLabel="Select event country"
              >
                <option value="">Select Country</option>

                {draft.country &&
                  !COUNTRIES.includes(draft.country) && (
                    <option value={draft.country}>
                      {draft.country}
                    </option>
                  )}

                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </SelectControl>
            </Field>

            <Field label="City / Region" required>
              <input
                value={draft.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="Enter city or region"
              />
            </Field>

            <div className="vef-wide">
              <Field label="Venue Name / Address" required>
                <input
                  value={draft.venue}
                  onChange={(e) => update("venue", e.target.value)}
                  placeholder="Event hall, stadium or venue address"
                />
              </Field>
            </div>

            <Field label="Event Start Date" required>
              <input
                type="date"
                value={draft.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </Field>

            <Field label="Start Time" required>
              <input
                type="time"
                value={draft.time}
                onChange={(e) => update("time", e.target.value)}
              />
            </Field>

            <Field label="Event End Date">
              <input
                type="date"
                value={draft.endDate}
                min={draft.date || undefined}
                onChange={(e) => update("endDate", e.target.value)}
              />
            </Field>

            <Field label="End Time">
              <input
                type="time"
                value={draft.endTime}
                onChange={(e) => update("endTime", e.target.value)}
              />
            </Field>
          </div>
        );

      /* ----------------------------------------------------
         STEP 3 — TICKET CATEGORIES
         ---------------------------------------------------- */

      case 2:
        return (
          <div className="vef-tickets">
            <div className="vef-section-head">
              <div>
                <h3>Ticket Categories</h3>

                <p>
                  Create custom categories such as VVIP, VIP,
                  Fan Pit, Platinum, Gold and Silver.
                </p>
              </div>

              <button
                type="button"
                className="vef-add-btn"
                onClick={addTier}
              >
                <Plus size={16} />
                Add Category
              </button>
            </div>

            <Field label="Ticket Currency">
              <SelectControl
                value={draft.currency}
                onChange={(value) => update("currency", value)}
                ariaLabel="Ticket currency"
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </SelectControl>
            </Field>

            {draft.ticketTiers.map((tier, index) => (
              <div className="vef-tier" key={tier.id}>
                <div className="vef-tier-head">
                  <strong>
                    <Ticket size={17} />
                    Category {index + 1}
                  </strong>

                  <button
                    type="button"
                    className="vef-remove"
                    onClick={() => removeTier(tier.id)}
                    aria-label={`Remove category ${index + 1}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="vef-grid">
                  <Field label="Category Name" required>
                    <input
                      value={tier.name}
                      onChange={(e) =>
                        updateTier(tier.id, {
                          name: e.target.value,
                        })
                      }
                      placeholder="VVIP, Gold, Fan Pit..."
                    />
                  </Field>

                  <Field
                    label={`Price (${draft.currency})`}
                    required
                  >
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={tier.price}
                      onChange={(e) =>
                        updateTier(tier.id, {
                          price: Number(e.target.value),
                        })
                      }
                    />
                  </Field>

                  <Field label="Total Capacity" required>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={tier.capacity}
                      onChange={(e) =>
                        updateTier(tier.id, {
                          capacity: Number(e.target.value),
                        })
                      }
                    />
                  </Field>

                  <Field label="Maximum Per Booking">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={tier.maxPerBooking}
                      onChange={(e) =>
                        updateTier(tier.id, {
                          maxPerBooking: Number(e.target.value),
                        })
                      }
                    />
                  </Field>

                  <div className="vef-wide">
                    <Field label="Category Description">
                      <input
                        value={tier.description}
                        onChange={(e) =>
                          updateTier(tier.id, {
                            description: e.target.value,
                          })
                        }
                        placeholder="Access area, benefits, entry details..."
                      />
                    </Field>
                  </div>
                </div>

                <label className="vef-check">
                  <input
                    type="checkbox"
                    checked={tier.enabled}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        enabled: e.target.checked,
                      })
                    }
                  />

                  Available for booking
                </label>
              </div>
            ))}

            <div className="vef-total">
              <div>
                <span>Total Ticket Capacity</span>
                <strong>
                  {totalCapacity.toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Starting Price</span>
                <strong>
                  {currencyAmount(minimumPrice, draft.currency)}
                </strong>
              </div>
            </div>
          </div>
        );

      /* ----------------------------------------------------
         STEP 4 — VENUE & SEATING
         ---------------------------------------------------- */

      case 3:
        return (
          <div className="vef-grid">
            <div className="vef-wide">
              <Field label="Admission / Seating Type">
                <SelectControl
                  value={draft.admissionType}
                  onChange={(value) =>
                    update(
                      "admissionType",
                      value as VenueAdmissionType
                    )
                  }
                  ariaLabel="Admission and seating type"
                >
                  <option value="general">
                    General Admission
                  </option>

                  <option value="zones">
                    Ticket Zones / Areas
                  </option>

                  <option value="reserved">
                    Reserved Seats
                  </option>

                  <option value="stadium">
                    Stadium / Stands
                  </option>
                </SelectControl>
              </Field>
            </div>

            <div className="vef-wide">
              <Field label="Upload Venue / Stadium Layout">
                <label className="vef-upload">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      void uploadImage(e, "venueLayoutImage")
                    }
                    disabled={uploading}
                  />

                  <UploadCloud size={29} />

                  <strong>Choose Venue Layout Image</strong>

                  <small>
                    Show the stage, sections and ticket areas
                    — JPG, PNG or WebP, under 1 MB
                  </small>
                </label>
              </Field>

              {draft.venueLayoutImage && (
                <div className="vef-image-preview vef-map-preview">
                  <img
                    src={draft.venueLayoutImage}
                    alt="Venue seating layout"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      update("venueLayoutImage", "")
                    }
                  >
                    <Trash2 size={15} />
                    Remove Layout
                  </button>
                </div>
              )}
            </div>

            {draft.admissionType === "stadium" && <div className="vef-wide vef-tickets">
              <div className="vef-section-head"><div><h3>Stadium configuration</h3><p>Configure demo stands on a normalized 0–1000 map.</p></div><button type="button" className="vef-add-btn" onClick={addSection}><Plus size={16}/> Add Stand</button></div>
              <div className="vef-grid">
                <Field label="Sport"><SelectControl ariaLabel="Sport type" value={stadium.sport} onChange={v => patchStadium({sport: v as VenueSport})}>{["cricket","football","basketball","tennis","athletics","badminton","volleyball","boxing","rugby","hockey","other"].map(v => <option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</SelectControl></Field>
                <Field label="Venue shape"><SelectControl ariaLabel="Venue shape" value={stadium.layout} onChange={v => patchStadium({layout: v as VenueLayoutType})}>{["oval","rectangular","arena","custom"].map(v => <option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</SelectControl></Field>
              </div>
              <svg viewBox="0 0 1000 1000" role="img" aria-label="Stadium section preview" style={{width:"100%",maxHeight:420,background:"#f7f4ee",borderRadius:16}}>
                {draft.venueLayoutImage ? <image href={draft.venueLayoutImage} width={1000} height={1000} preserveAspectRatio="none"/> : stadium.layout === "oval" ? <ellipse cx={500} cy={500} rx={200} ry={300} fill="#b8d8b1"/> : stadium.layout !== "custom" ? <rect x={300} y={250} width={400} height={500} rx={stadium.layout === "arena" ? 80 : 8} fill="#b8d8b1"/> : null}
                {stadium.sections.map(section => { const z = zones.find(z => z.id === section.zoneId); return <g key={section.id}><polygon points={section.points.map(p => `${p.x},${p.y}`).join(" ")} fill={z?.color || "#c58b30"} fillOpacity={0.8} stroke="white" strokeWidth={4}/><text x={section.labelPosition.x} y={section.labelPosition.y} textAnchor="middle" dominantBaseline="middle" fontSize={24} fill="#222">{z?.name}</text></g>; })}
              </svg>
              {stadium.sections.map((section, index) => { const z = zones.find(z => z.id === section.zoneId); if (!z) return null; return <div className="vef-tier" key={section.id}>
                <div className="vef-tier-head"><strong>Stand {index+1}</strong><button type="button" className="vef-remove" onClick={() => removeSection(section)} aria-label={`Remove stand ${index+1}`}><Trash2 size={17}/></button></div>
                <div className="vef-grid">
                  <Field label="Stand name"><input value={z.name} onChange={e => patchZone(z.id,{name:e.target.value})}/></Field>
                  <Field label="Ticket category"><SelectControl ariaLabel="Stand ticket category" value={z.ticketTierId} onChange={v => patchZone(z.id,{ticketTierId:v})}>{draft.ticketTiers.filter(t => t.enabled).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</SelectControl></Field>
                  <Field label="Capacity"><input type="number" min={1} step={1} value={z.capacity ?? 1} onChange={e => patchZone(z.id,{capacity:Number(e.target.value)})}/></Field>
                  <Field label="Stand colour"><input type="color" value={z.color || "#c58b30"} onChange={e => patchZone(z.id,{color:e.target.value})}/></Field>
                  <div className="vef-wide"><label className="vef-check"><input type="checkbox" checked={z.available !== false} onChange={e => patchZone(z.id,{available:e.target.checked})}/> Available for booking</label></div>
                  {section.points.map((point,i) => <div key={i} className="vef-grid"><Field label={`Point ${i+1} X`}><input type="number" min={0} max={1000} value={point.x} onChange={e => patchSection(section.id,{points:section.points.map((p,j)=>j===i?{...p,x:Number(e.target.value)}:p)})}/></Field><Field label={`Point ${i+1} Y`}><input type="number" min={0} max={1000} value={point.y} onChange={e => patchSection(section.id,{points:section.points.map((p,j)=>j===i?{...p,y:Number(e.target.value)}:p)})}/></Field></div>)}
                  <Field label="Label X"><input type="number" min={0} max={1000} value={section.labelPosition.x} onChange={e=>patchSection(section.id,{labelPosition:{...section.labelPosition,x:Number(e.target.value)}})}/></Field>
                  <Field label="Label Y"><input type="number" min={0} max={1000} value={section.labelPosition.y} onChange={e=>patchSection(section.id,{labelPosition:{...section.labelPosition,y:Number(e.target.value)}})}/></Field>
                </div><button type="button" className="vef-add-btn" onClick={()=>patchSection(section.id,{points:[...section.points,{x:500,y:500}]})}>Add polygon point</button>{section.points.length>3 && <button type="button" className="vef-btn vef-btn-outline" onClick={()=>patchSection(section.id,{points:section.points.slice(0,-1)})}>Remove last point</button>}
              </div>; })}
            </div>}
            <Field label="Stage Position">
              <SelectControl
                value={draft.stagePosition}
                onChange={(value) =>
                  update("stagePosition", value)
                }
                ariaLabel="Stage position"
              >
                <option value="">Not Specified</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="center">Center</option>
              </SelectControl>
            </Field>

            <div className="vef-wide">
              <Field label="Venue / Seating Notes">
                <textarea
                  rows={4}
                  value={draft.venueNotes}
                  onChange={(e) =>
                    update("venueNotes", e.target.value)
                  }
                  placeholder="Describe entry gates, ticket zones, stand names and stage arrangements..."
                />
              </Field>
            </div>

            <div className="vef-info vef-wide">
              <Map size={19} />

              <p>
                Uploaded images are visual references. Stadium polygons define demo booking sections; live availability and exact seat reservations require backend inventory.
              </p>
            </div>
          </div>
        );

      /* ----------------------------------------------------
         STEP 5 — BOOKING SETTINGS
         ---------------------------------------------------- */

      case 4:
        return (
          <div className="vef-grid">
            <Field label="Ticket Sales Start">
              <input
                type="datetime-local"
                value={draft.salesStart}
                onChange={(e) =>
                  update("salesStart", e.target.value)
                }
              />
            </Field>

            <Field label="Ticket Sales End">
              <input
                type="datetime-local"
                value={draft.salesEnd}
                onChange={(e) =>
                  update("salesEnd", e.target.value)
                }
              />
            </Field>

            <div className="vef-wide">
              <Field
                label="Refund / Cancellation Policy"
                required
              >
                <textarea
                  rows={4}
                  value={draft.refundPolicy}
                  onChange={(e) =>
                    update("refundPolicy", e.target.value)
                  }
                  placeholder="Explain whether tickets can be refunded and any applicable deadlines..."
                />
              </Field>
            </div>

            <div className="vef-wide">
              <Field
                label="Event Terms & Conditions"
                required
              >
                <textarea
                  rows={4}
                  value={draft.terms}
                  onChange={(e) =>
                    update("terms", e.target.value)
                  }
                  placeholder="Entry requirements, age limits, restrictions, event rules..."
                />
              </Field>
            </div>

            <div className="vef-wide">
              <label className="vef-check">
                <input
                  type="checkbox"
                  checked={draft.bookingEnabled}
                  onChange={(e) =>
                    update("bookingEnabled", e.target.checked)
                  }
                />

                Enable ticket bookings for this event
              </label>
            </div>

            <div className="vef-info vef-wide">
              <Info size={19} />

              <p>
                A successful payment must be verified by the
                backend before a confirmed booking or QR ticket
                is issued. The admin form does not create
                customer tickets.
              </p>
            </div>
          </div>
        );

      /* ----------------------------------------------------
         STEP 6 — REVIEW & PUBLISH
         ---------------------------------------------------- */

      default:
        return (
          <div className="vef-review">
            <div className="vef-review-title">
              <CheckCircle2 size={23} />

              <div>
                <h3>Review Your Event</h3>
                <p>Check the details before publishing.</p>
              </div>
            </div>

            {draft.imageUrl && (
              <img
                className="vef-review-banner"
                src={draft.imageUrl}
                alt="Event banner"
              />
            )}

            <div className="vef-review-grid">
              <div>
                <span>Event</span>
                <strong>{draft.title || "Not entered"}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{draft.category}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>
                  {draft.city || "City"}, {draft.country}
                </strong>
              </div>

              <div>
                <span>Venue</span>
                <strong>{draft.venue || "Not entered"}</strong>
              </div>

              <div>
                <span>Event Date</span>
                <strong>
                  {draft.date || "Not set"} {draft.time}
                </strong>
              </div>

              <div>
                <span>Ticket Categories</span>
                <strong>{enabledTiers.length}</strong>
              </div>

              <div>
                <span>Total Capacity</span>
                <strong>
                  {totalCapacity.toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Starting Price</span>
                <strong>
                  {currencyAmount(minimumPrice, draft.currency)}
                </strong>
              </div>

              <div>
                <span>Seating Type</span>
                <strong>{draft.admissionType}</strong>
              </div>

              <div>
                <span>Booking Status</span>
                <strong>
                  {draft.bookingEnabled ? "Enabled" : "Disabled"}
                </strong>
              </div>
            </div>

            {draft.artists.length > 0 && <section style={{ marginBlock: 16 }}>
              <h4>Artists &amp; Performers</h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 12 }}>
                {draft.artists.map((artist) => <div key={artist.id} style={{ width: 120, textAlign: "center", overflowWrap: "anywhere" }}>
                  {artist.imageUrl && <img src={artist.imageUrl} alt={artist.name || "Artist"} style={{ width: 76, height: 76, objectFit: "cover", borderRadius: "50%", margin: "0 auto 8px" }} />}
                  <strong style={{ display: "block" }}>{artist.name || "Unnamed artist"}</strong>
                  {artist.role && <small>{artist.role}</small>}
                </div>)}
              </div>
            </section>}
            <div className="vef-review-tiers">
              <h4>Ticket Categories</h4>

              {draft.ticketTiers.map((tier) => (
                <div key={tier.id}>
                  <span>
                    {tier.name || "Unnamed"}
                    {!tier.enabled && " (Disabled)"}
                  </span>

                  <strong>
                    {currencyAmount(tier.price, draft.currency)}
                    {" · "}
                    {tier.capacity} tickets
                  </strong>
                </div>
              ))}
            </div>

            {draft.venueLayoutImage && (
              <div className="vef-review-layout">
                <h4>Venue Map</h4>

                <img
                  src={draft.venueLayoutImage}
                  alt="Uploaded venue layout"
                />
              </div>
            )}
          </div>
        );
    }
  };

  /* ========================================================
     FORM SUBMISSION
     ======================================================== */

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (step < 5) {
      next();
    }
  };

  /* ========================================================
     MAIN RENDER
     ======================================================== */

  return (
    <div
      className="vef-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="vef-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={
          initialEvent?.id ? "Edit Event" : "Create New Event"
        }
      >
        {/* HEADER */}

        <header className="vef-header">
          <div>
            <p className="vef-eyebrow">
              <CalendarDays size={14} />
              VIZHATICKETS EVENT MANAGEMENT
            </p>

            <h2>
              {initialEvent?.id
                ? "Edit Event"
                : "Create New Event"}
            </h2>

            <p>
              Configure your event, ticket tiers and venue.
            </p>
          </div>

          <button
            type="button"
            className="vef-close"
            onClick={onClose}
            aria-label="Close event form"
          >
            <X size={21} />
          </button>
        </header>

        {/* PROGRESS NAVIGATION */}

        <div
          className="vef-progress"
          aria-label="Event setup steps"
        >
          {STEPS.map((label, index) => (
            <button
              type="button"
              key={label}
              className={[
                "vef-step",
                step === index ? "vef-step-active" : "",
                step > index ? "vef-step-complete" : "",
              ].join(" ")}
              onClick={() => {
                setStep(index);
                setError("");
              }}
            >
              <span>
                {step > index ? (
                  <Check size={14} />
                ) : (
                  index + 1
                )}
              </span>

              <small>{label}</small>
            </button>
          ))}
        </div>

        {/* FORM */}

        <form
          className="vef-form"
          onSubmit={submitForm}
        >
          <div className="vef-body" key={step}>
            <div className="vef-content-heading">
              <h3>{STEPS[step]}</h3>

              <p>
                Step {step + 1} of {STEPS.length}
              </p>
            </div>

            {stepContent()}

            {error && (
              <div className="vef-error" role="alert">
                <Info size={18} />
                {error}
              </div>
            )}
          </div>

          {/* FOOTER */}

          <footer className="vef-footer">
            <div className="vef-footer-left">
              <button
                type="button"
                className="vef-btn vef-btn-light"
                onClick={
                  step === 0
                    ? onClose
                    : () => {
                        setStep((current) => current - 1);
                        setError("");
                      }
                }
              >
                <ArrowLeft size={16} />
                {step === 0 ? "Cancel" : "Back"}
              </button>
            </div>

            <div className="vef-footer-right">
              <button
                type="button"
                className="vef-btn vef-btn-outline"
                disabled={saving || uploading}
                onClick={() => void save("Draft")}
              >
                <Save size={16} />
                Save Draft
              </button>

              {step < 5 ? (
                <button
                  type="submit"
                  className="vef-btn vef-btn-primary"
                  disabled={saving || uploading}
                >
                  Continue
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="vef-btn vef-btn-primary"
                  disabled={saving || uploading}
                  onClick={() => void save("Published")}
                >
                  <CheckCircle2 size={17} />
                  Publish Event
                </button>
              )}
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
