import { useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  CalendarDays,
  Ticket,
  Wallet,
  Users,
  ArrowRight,
  MapPin,
  Clock,
  UserRound,
  ImageIcon,
  Building2,
  Mail,
  ShieldCheck,
  Phone,
  Globe,
} from "lucide-react";

import {
  useOrganizerData,
  type AllocationSummary,
  type OrganizerProfile,
} from "../lib/organizerData";

import {
  logoutOrganizer,
} from "../lib/organizerSession";

import OrganizerSidebar, {
  type OrganizerSection,
} from "./OrganizerSidebar";

import OrganizerReports from "./OrganizerReports";

import "./Organizer.css";

/* ==========================================================
   CURRENCY FORMATTING
   ========================================================== */

const money = (
  values: Record<string, number>
): string => {
  return (
    Object.entries(values)
      .map(
        ([currency, value]) =>
          `${currency} ${value.toLocaleString("en", {
            maximumFractionDigits: 2,
          })}`
      )
      .join(" · ") || "No sales"
  );
};

/* ==========================================================
   SECTION TITLES
   ========================================================== */

const titles: Record<OrganizerSection, string> = {
  overview: "Overview",
  events: "My Events",
  bookings: "Ticket Bookings",
  analytics: "Sales Analytics",
  reports: "Reports",
  profile: "My Profile",
};

/* ==========================================================
   BREAKDOWN COMPONENT PROPS
   ========================================================== */

interface BreakdownProps {
  rows: AllocationSummary[];
  title: string;
}

/* ==========================================================
   TICKET CATEGORY AND VENUE ZONE BREAKDOWN
   ========================================================== */

function Breakdown({
  rows,
  title,
}: BreakdownProps) {
  return (
    <section className="vop-panel">
      <h2>{title}</h2>

      {!rows.length ? (
        <p className="vop-muted">
          No configured categories or zones.
        </p>
      ) : (
        <div className="vop-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category / zone</th>
                <th>Capacity</th>
                <th>Booked</th>
                <th>Remaining</th>
                <th>Demo sales</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>

                  <td>
                    {row.capacity ?? "Unknown"}
                  </td>

                  <td>{row.booked}</td>

                  <td>
                    {row.remaining ?? "Unknown"}
                  </td>

                  <td>{money(row.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

interface ProfileProps {
  profile: OrganizerProfile | null;
  name: string;
  email: string;
}

function ProfileDetails({ profile, name, email }: ProfileProps) {
  const address = [
    profile?.addressLine1,
    profile?.addressLine2,
    profile?.city,
    profile?.region,
    profile?.postalCode,
    profile?.country,
  ].filter(Boolean).join(", ");

  const groups = [
    {
      title: "Organization",
      Icon: Building2,
      fields: [
        ["Organization name", profile?.name || name],
        ["Organization type", profile?.organizerType],
        ["Registration number", profile?.registrationNumber],
        ["Website", profile?.website],
      ],
    },
    {
      title: "Contact information",
      Icon: Phone,
      fields: [
        ["Contact person", profile?.contactName],
        ["Designation", profile?.contactPosition],
        ["Business email", profile?.email],
        ["Phone number", profile?.phone],
        ["WhatsApp", profile?.whatsapp],
      ],
    },
    {
      title: "Business location",
      Icon: Globe,
      fields: [
        ["Country", profile?.country],
        ["Address", address],
      ],
    },
    {
      title: "Portal access",
      Icon: ShieldCheck,
      fields: [
        ["Login email", email],
        ["Account status", profile?.status],
        ["Verification", profile?.verificationStatus],
      ],
    },
  ];

  return (
    <div className="vop-profile-page">
      <section className="vop-panel vop-profile-hero">
        <div className="vop-profile-mark">
          {profile?.logo ? (
            <img src={profile.logo} alt="Organization logo" />
          ) : (
            <Building2 size={38} strokeWidth={1.5} aria-hidden="true" />
          )}
        </div>

        <div className="vop-profile-heading">
          <small>Organizer account</small>
          <h2>{profile?.displayName || profile?.name || name}</h2>
          <p><Mail size={16} aria-hidden="true" /> {email}</p>
        </div>

        {profile?.portalEnabled && (
          <span className="vop-profile-active">
            <ShieldCheck size={16} aria-hidden="true" /> Active access
          </span>
        )}
      </section>

      {!profile && (
        <p className="vop-note">Organization details are not available.</p>
      )}

      <div className="vop-profile-grid">
        {groups.map(({ title, Icon, fields }) => {
          const available = fields.filter(([, value]) => Boolean(value));

          if (!available.length) return null;

          return (
            <section className="vop-panel vop-profile-card" key={title}>
              <h2><Icon size={20} aria-hidden="true" /> {title}</h2>
              <dl>
                {available.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>

      <p className="vop-profile-footnote">
        Contact your administrator to update your details.
      </p>
    </div>
  );
}

/* ==========================================================
   MAIN ORGANIZER APPLICATION
   ========================================================== */

export default function OrganizerApp() {
  /* ========================================================
     DATA AND NAVIGATION
     ======================================================== */

  const data = useOrganizerData();

  const navigate = useNavigate();

  /* ========================================================
     COMPONENT STATE
     ======================================================== */

  const [section, setSection] =
    useState<OrganizerSection>("overview");

  const [open, setOpen] = useState(false);

  const [eventId, setEventId] = useState("");

  /* ========================================================
     SESSION VALIDATION
     ======================================================== */

  if (!data.session) {
    return <Navigate to="/" replace />;
  }

  /* ========================================================
     SELECTED EVENT
     ======================================================== */

  const selected =
    data.events.find(
      (record) => record.event.id === eventId
    ) ?? data.events[0];

  /* ========================================================
     FILTERED BOOKING RECORDS
     ======================================================== */

  const bookings = eventId && data.events.some(record => record.event.id === eventId)
    ? data.events
        .filter(
          (record) => record.event.id === eventId
        )
        .flatMap(
          (record) => record.bookings
        )
    : data.events.flatMap(
        (record) => record.bookings
      );

  /* ========================================================
     EVENT SELECTION HANDLER
     ======================================================== */

  const choose = (id: string) => {
    setEventId(id);
    setSection("events");
  };

  /* ========================================================
     LOGOUT HANDLER
     ======================================================== */

  const handleLogout = () => {
    logoutOrganizer();

    navigate("/", {
      replace: true,
    });
  };

  /* ========================================================
     DASHBOARD STATISTICS
     ======================================================== */

  const dashboardStats = [
    {
      label: "Assigned events",
      value: data.totalEvents,
      Icon: CalendarDays,
    },
    {
      label: "Bookings",
      value: data.totalBookings,
      Icon: Users,
    },
    {
      label: "Tickets booked",
      value: data.totalTickets,
      Icon: Ticket,
    },
    {
      label: "Demo ticket sales",
      value: money(data.sales),
      Icon: Wallet,
    },
  ];

  /* ========================================================
     ORGANIZER APPLICATION LAYOUT
     ======================================================== */

  return (
    <div className="vop">
      {/* Organizer Sidebar */}

      <OrganizerSidebar
        section={section}
        onSelect={setSection}
        open={open}
        onClose={() => setOpen(false)}
        name={data.session.name}
        onLogout={handleLogout}
      />

      {/* Main Content */}

      <main className="vop-main">
        {/* ================================================
            DASHBOARD HEADER
            ================================================ */}

        <header className="vop-header">
          <button
            className="vop-mobile vop-icon"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>

          <div>
            <small>Organizer workspace</small>

            <h1>{titles[section]}</h1>
          </div>

          <div className="vop-header-actions">
            <span className="vop-demo">Demo mode</span>
            <button
              type="button"
              className="vop-header-avatar"
              aria-label="My profile"
              onClick={() => setSection("profile")}
            >
              <UserRound size={18} />
            </button>
          </div>
        </header>

        {/* ================================================
            DASHBOARD CONTENT
            ================================================ */}

        <div className="vop-content">
          {/* ==============================================
              OVERVIEW SECTION
              ============================================== */}

          {section === "overview" && (
            <>
              {/* Welcome Banner */}

              <div className="vop-welcome vop-welcome-premium">
                <div>
                  <small>
                    YOUR EVENT PERFORMANCE
                  </small>

                  <h2>
                    Welcome, {data.session.name}
                  </h2>

                  <p>
                    Manage your event insights in one place.
                  </p>
                </div>

                <button
                  onClick={() => setSection("events")}
                >
                  View events

                  <ArrowRight size={18} />
                </button>
              </div>

              {/* Statistics Cards */}

              <div className="vop-stats">
                {dashboardStats.map(
                  ({ label, value, Icon }) => (
                    <div
                      className="vop-stat"
                      key={label}
                    >
                      <Icon size={22} />

                      <span>{label}</span>

                      <strong>{value}</strong>
                    </div>
                  )
                )}
              </div>
            </>
          )}

          {/* ==============================================
              ASSIGNED EVENTS SECTION
              ============================================== */}

          {(section === "overview" ||
            section === "events") && (
            <section className="vop-panel">
              <h2>Assigned events</h2>

              {!data.events.length ? (
                <p className="vop-muted">
                  No events assigned yet. Contact your
                  administrator.
                </p>
              ) : (
                <div className="vop-events">
                  {data.events.map((record) => (
                    <button
                      className={`vop-event${section === "events" ? " vop-event-select" : ""}${section === "events" && selected?.event.id === record.event.id ? " is-selected" : ""}`}
                      type="button"
                      aria-pressed={section === "events" ? selected?.event.id === record.event.id : undefined}
                      key={record.event.id}
                      onClick={() =>
                        choose(record.event.id)
                      }
                    >
                      <div className="vop-event-cover">
                        {record.event.imageUrl ? (
                          <img
                            src={record.event.imageUrl}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <ImageIcon size={28} aria-hidden="true" />
                        )}
                      </div>

                      <div className="vop-event-copy">
                        <span className="vop-status">
                          {record.event.status}
                        </span>
                        <strong>{record.event.title}</strong>
                        <span className="vop-event-meta">
                          <MapPin size={15} />
                          {[record.event.date, record.event.venue]
                            .filter(Boolean)
                            .join(" · ") || "Not configured"}
                        </span>
                        <span className="vop-event-meta">
                          <Ticket size={15} />
                          {record.ticketsBooked} tickets booked
                        </span>
                      </div>

                      {section === "overview" && (
                        <span className="vop-event-link">
                          View details <ArrowRight size={16} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ==============================================
              EVENT SELECTION FILTER
              ============================================== */}

          {(section === "analytics" ||
            section === "bookings") && (
            <label className="vop-filter">
              Event

              <select
                value={section === "analytics" ? selected?.event.id ?? "" : data.events.some(r => r.event.id === eventId) ? eventId : ""}
                onChange={(event) =>
                  setEventId(event.target.value)
                }
              >
                {section === "bookings" ? (
                  <option value="">All assigned events</option>
                ) : !data.events.length ? (
                  <option value="">No assigned events</option>
                ) : null}

                {data.events.map((record) => (
                  <option
                    key={record.event.id}
                    value={record.event.id}
                  >
                    {record.event.title}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* ==============================================
              EVENT DETAILS AND SALES ANALYTICS
              ============================================== */}

          {(section === "events" ||
            section === "analytics") &&
            selected && (
              <>
                {/* Event Information */}

                <section className="vop-panel">
                  <h2>
                    {selected.event.title}
                  </h2>

                  <div className="vop-details">
                    {[
                      {
                        label: "Start",
                        value: [selected.event.date, selected.event.time].filter(Boolean).join(" ") || "Not configured",
                        Icon: CalendarDays,
                      },
                      {
                        label: "End",
                        value: [selected.event.endDate, selected.event.endTime].filter(Boolean).join(" ") || "Not configured",
                        Icon: CalendarDays,
                      },
                      {
                        label: "Booking opens",
                        value: selected.event.salesStart || "Not configured",
                        Icon: Ticket,
                      },
                      {
                        label: "Booking closes",
                        value: selected.event.salesEnd || "Not configured",
                        Icon: Clock,
                      },
                      {
                        label: "Capacity",
                        value: selected.capacity ?? "Unknown",
                        Icon: Users,
                      },
                      {
                        label: "Tickets booked",
                        value: selected.ticketsBooked,
                        Icon: Ticket,
                      },
                      {
                        label: "Remaining",
                        value: selected.remaining ?? "Unknown",
                        Icon: Ticket,
                      },
                      {
                        label: "Demo sales",
                        value: money(selected.sales),
                        Icon: Wallet,
                      },
                    ].map(({ label, value, Icon }) => (
                      <div className="vop-detail-item" key={label}>
                        <Icon size={19} aria-hidden="true" />
                        <small>{label}</small>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>

                  {/* Incomplete Category Allocation Notice */}

                  {selected.unallocatedTickets > 0 && (
                    <p className="vop-note">
                      {selected.unallocatedTickets} tickets
                      have no reliable category allocation.
                      Category totals may be incomplete.
                    </p>
                  )}
                </section>

                {/* Ticket Category Performance */}

                <Breakdown
                  title="Ticket category performance"
                  rows={selected.categories}
                />

                {/* Venue Zone Performance */}

                {selected.zones.length > 0 && (
                  <>
                    <Breakdown
                      title="Venue zone performance"
                      rows={selected.zones}
                    />

                    {selected.unallocatedZoneTickets > 0 && (
                      <p className="vop-note">
                        {selected.unallocatedZoneTickets}{" "}
                        tickets have no reliable zone
                        allocation.
                      </p>
                    )}
                  </>
                )}
              </>
            )}

          {/* ==============================================
              TICKET BOOKINGS SECTION
              ============================================== */}

          {section === "bookings" && (
            <section className="vop-panel">
              <h2>Demo booking records</h2>

              <div className="vop-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Event</th>
                      <th>Booked on</th>
                      <th>Tickets</th>
                      <th>Ticket subtotal</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          {booking.reference}
                        </td>

                        <td>
                          {booking.eventTitle}
                        </td>

                        <td>
                          {booking.createdAt.slice(0, 10)}
                        </td>

                        <td>
                          {booking.quantity}
                        </td>

                        <td>
                          {money({
                            [booking.currency]:
                              booking.subtotal,
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!bookings.length && (
                <div className="vop-empty">
                  <Ticket size={44} strokeWidth={1.3} aria-hidden="true" />
                  <strong>No demo bookings found</strong>
                  <p>Bookings for this event will appear here once available.</p>
                </div>
              )}
            </section>
          )}

          {/* ==============================================
              REPORTS SECTION
              ============================================== */}

          {section === "reports" && (
            <OrganizerReports />
          )}

          {/* ==============================================
              ORGANIZER PROFILE SECTION
              ============================================== */}

          {section === "profile" && (
            <ProfileDetails
              profile={data.profile}
              name={data.session.name}
              email={data.session.email}
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* ==========================================================
   END OF ORGANIZER APPLICATION
   ========================================================== */