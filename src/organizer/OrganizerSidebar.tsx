import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  ChartNoAxesCombined,
  FileDown,
  UserRound,
  LogOut,
  X,
} from "lucide-react";

/* ==========================================================
   ORGANIZER SECTION TYPES
   ========================================================== */

export type OrganizerSection =
  | "overview"
  | "events"
  | "bookings"
  | "analytics"
  | "reports"
  | "profile";

/* ==========================================================
   SIDEBAR PROPS
   ========================================================== */

interface OrganizerSidebarProps {
  section: OrganizerSection;
  onSelect: (section: OrganizerSection) => void;
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
  name: string;
}

/* ==========================================================
   NAVIGATION ITEMS
   ========================================================== */

const items = [
  {
    id: "overview",
    label: "Overview",
    Icon: LayoutDashboard,
  },
  {
    id: "events",
    label: "My Events",
    Icon: CalendarDays,
  },
  {
    id: "bookings",
    label: "Ticket Bookings",
    Icon: Ticket,
  },
  {
    id: "analytics",
    label: "Sales Analytics",
    Icon: ChartNoAxesCombined,
  },
  {
    id: "reports",
    label: "Reports",
    Icon: FileDown,
  },
  {
    id: "profile",
    label: "My Profile",
    Icon: UserRound,
  },
] as const;

/* ==========================================================
   ORGANIZER SIDEBAR
   ========================================================== */

export default function OrganizerSidebar({
  section,
  onSelect,
  open,
  onClose,
  onLogout,
  name,
}: OrganizerSidebarProps) {
  const organizerInitial =
    name.trim().charAt(0).toUpperCase() || "O";

  const handleNavigation = (
    nextSection: OrganizerSection
  ) => {
    onSelect(nextSection);
    onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}

      {open && (
        <button
          type="button"
          className="vop-overlay"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}

      <aside
        className={`vop-sidebar ${
          open ? "is-open" : ""
        }`}
        aria-label="Organizer sidebar"
      >
        {/* Brand Identity */}

        <div className="vop-brand">
          <div className="vop-brand-mark">
            <Ticket
              size={32}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>

          <div className="vop-brand-copy">
            <strong>VizhaTickets</strong>
            <small>Organizer portal</small>
          </div>

          <button
            type="button"
            className="vop-mobile vop-icon vop-close"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}

        <div className="vop-navigation">
          <div className="vop-nav-label">
            Workspace
          </div>

          <nav
            className="vop-nav"
            aria-label="Organizer navigation"
          >
            {items.map(({ id, label, Icon }) => {
              const isActive = section === id;

              return (
                <button
                  key={id}
                  type="button"
                  className={`vop-nav-item ${
                    isActive ? "is-active" : ""
                  }`}
                  aria-current={
                    isActive ? "page" : undefined
                  }
                  onClick={() =>
                    handleNavigation(id)
                  }
                >
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <span className="vop-nav-text">
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account and Sign Out */}

        <div className="vop-sidebar-bottom">
          <div className="vop-account">
            <span
              className="vop-avatar"
              aria-hidden="true"
            >
              {organizerInitial}
            </span>

            <div className="vop-account-info">
              <strong title={name}>
                {name}
              </strong>

              <small>Organizer</small>
            </div>
          </div>

          <button
            type="button"
            className="vop-logout"
            onClick={onLogout}
          >
            <LogOut
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
            />

            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}