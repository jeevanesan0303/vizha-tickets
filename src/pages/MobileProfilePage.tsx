import { Link, useNavigate } from "react-router-dom";
import { UserRound, Ticket, LayoutGrid, Info, Headset, FileText, ShieldCheck, ChevronRight, Lock, LogOut, type LucideIcon } from "lucide-react";
import { useCustomerSession, logoutCustomer } from "../lib/customerSession";
import { useAuthModal } from "../contexts/AuthModalContext";

const rowClass = "flex min-h-14 w-full min-w-0 items-center gap-3 px-3 py-3 text-left text-sm font-medium text-[#29231e] transition-colors hover:bg-[#fff7e9] focus-visible:outline-2 focus-visible:outline-[#b57918]";

export default function MobileProfilePage() {
  const { customer, isAuthenticated } = useCustomerSession();
  const { openLogin } = useAuthModal();
  const navigate = useNavigate();
  const signedIn = Boolean(isAuthenticated && customer);
  const groups: { title: string; items: { label: string; to: string; icon: LucideIcon; protected?: boolean; description?: string }[] }[] = [
    { title: "Your account", items: [
      { label: "My Tickets", to: "/my-tickets", icon: Ticket, protected: true, description: "View and manage your event tickets" },
      { label: "My Profile", to: "/profile", icon: UserRound, protected: true, description: "Personal information and details" },
    ] },
    { title: "Discover & support", items: [
      { label: "Explore Categories", to: "/categories", icon: LayoutGrid },
      { label: "About VizhaTickets", to: "/about", icon: Info },
      { label: "Contact & Support", to: "/contact", icon: Headset },
    ] },
    { title: "Legal", items: [
      { label: "Terms & Conditions", to: "/terms-and-conditions", icon: FileText },
      { label: "Privacy Policy", to: "/privacy-policy", icon: ShieldCheck },
    ] },
  ];
  return (
    <main className="min-h-dvh bg-[#f8f6f2] text-[#29231e]" style={{paddingBottom: "calc(88px + env(safe-area-inset-bottom, 0px))"}}>
      <div className="border-b border-[#eee5d9] bg-white px-4 py-4" style={{paddingTop: "max(16px, env(safe-area-inset-top, 0px))"}}><h1 className="mx-auto max-w-lg text-xl font-bold">Profile</h1></div>
      <div className="mx-auto max-w-lg space-y-4 px-3 py-4 sm:px-5">
        <section className="rounded-2xl border border-[#ecd7b8] bg-linear-to-br from-[#fff8eb] to-[#f9e6c5] p-4">
          {signedIn && customer ? <div className="flex min-w-0 items-center gap-3"><span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#efd2a0] text-xl font-bold text-[#87520e]">{customer.name.trim().charAt(0).toUpperCase() || "C"}</span><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide text-[#916329]">Welcome back</p><h2 className="mt-1 wrap-break-word text-lg font-bold">{customer.name}</h2><p className="break-all text-sm text-[#75614b]">{customer.email}</p></div></div> : <><div className="flex items-center gap-3"><div className="min-w-0 flex-1"><h2 className="text-lg font-bold">Your next experience awaits.</h2><p className="mt-1 text-sm text-[#75614b]">Sign in to manage your tickets and account.</p></div><Ticket size={36} className="shrink-0 text-[#b57918]" aria-hidden="true"/></div><button type="button" onClick={() => openLogin()} className="mt-3 min-h-11 w-full rounded-xl bg-[#a96613] px-4 text-sm font-bold text-white">Sign In</button></>}
        </section>
        {groups.map(group => <section key={group.title}><h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-[#786b5c]">{group.title}</h2><div className="divide-y divide-[#f0e9df] overflow-hidden rounded-xl border border-[#eee7dd] bg-white">{group.items.map(item => { const locked = item.protected && !signedIn; const content = <><item.icon size={21} className="shrink-0 text-[#a76b22]" aria-hidden="true"/><span className="min-w-0 flex-1"><span className="block">{item.label}</span>{item.description && <span className="mt-0.5 block text-xs font-normal text-[#756b60]">{item.description}</span>}</span>{locked ? <Lock size={16} className="shrink-0 text-[#85796a]" aria-hidden="true"/> : <ChevronRight size={17} className="shrink-0 text-[#85796a]" aria-hidden="true"/>}</>; return locked ? <button key={item.to} type="button" onClick={() => openLogin()} className={rowClass}>{content}</button> : <Link key={item.to} to={item.to} className={rowClass}>{content}</Link>; })}</div></section>)}
        {signedIn && <button type="button" onClick={() => { logoutCustomer(); navigate("/mobile-profile", {replace:true}); }} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#eaded6] bg-white text-sm font-semibold text-[#b43e3e]"><LogOut size={19}/> Sign Out</button>}
        <p className="text-center text-xs text-[#786b5c]">VizhaTickets · Discover. Book. Experience.</p>
      </div>
    </main>
  );
}
