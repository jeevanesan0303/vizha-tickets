import { Link, useLocation } from "react-router-dom";
import { House, CalendarDays, UserRound } from "lucide-react";

export default function MobileBottomNav() {
  const { pathname: rawPath } = useLocation();
  const pathname = rawPath.replace(/\/+$/, "") || "/";
  const items = [
    { label: "Home", to: "/", Icon: House, active: pathname === "/" },
    { label: "Events", to: "/events", Icon: CalendarDays, active: /^\/(events|event|categories)(\/|$)/.test(pathname) },
    { label: "Profile", to: "/mobile-profile", Icon: UserRound, active: /^\/(mobile-profile|profile|my-tickets|my-bookings|dashboard)(\/|$)/.test(pathname) },
  ];

  if (/^\/(admin|checkout|booking-success|event)(\/|$)/.test(pathname) || /^\/events\/.+/.test(pathname)) return null;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="vizha-mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-1 border-t border-[#eee4d8] bg-white shadow-[0_-5px_25px_rgba(69,40,12,0.08)] md:hidden"
      style={{
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        paddingLeft: "max(8px, env(safe-area-inset-left, 0px))",
        paddingRight: "max(8px, env(safe-area-inset-right, 0px))",
        paddingTop: 6,
        paddingBottom: "calc(6px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {items.map(({ label, to, Icon, active }) => (
        <Link key={to} to={to} aria-current={active ? "page" : undefined}
          className="group flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-[#c9790b]">
          <span className={`flex h-8 w-14 items-center justify-center rounded-xl transition-colors duration-200 motion-reduce:transition-none ${active ? "bg-[#fff0dc] text-[#b66b08]" : "text-[#666666] group-hover:bg-[#fff7ed]"}`}>
            <Icon size={23} strokeWidth={active ? 2.3 : 1.8} aria-hidden="true" />
          </span>
          <span className={`text-[12px] leading-4 ${active ? "font-bold text-[#a85f08]" : "font-medium text-[#666666]"}`}>{label}</span>
          <span aria-hidden="true" className={`h-[3px] w-[18px] rounded-full ${active ? "bg-[#c58b30]" : "bg-transparent"}`} />
        </Link>
      ))}
    </nav>
  );
}
