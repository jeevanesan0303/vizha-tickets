import { DEMO_MODE } from "./demoMode";

// Frontend demo only. Never use real organizer credentials here.
export const ORGANIZER_SESSION_KEY = "vizha_organizer_session_v1";
export const ORGANIZER_SESSION_EVENT = "vizha-organizer-session-changed";
const ORGANIZERS_KEY = "vizha_admin_organizers_v1";
const DATA_EVENT = "vizha-admin-data-changed";
interface Account {
  id: string; name: string; displayName?: string; status: string;
  portalEmail?: string; portalEnabled?: boolean; portalPasswordVerifier?: string;
}
export interface OrganizerSession {
  id: string; email: string; name: string; role: "organizer"; loginAt: string;
}
interface StoredSession extends OrganizerSession { verifier: string }
function accounts(): Account[] {
  if (!DEMO_MODE || typeof window === "undefined") return [];
  try {
    const data: unknown = JSON.parse(localStorage.getItem(ORGANIZERS_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter(a => a && typeof a.id === "string" && typeof a.name === "string") : [];
  } catch { return []; }
}
const emailOf = (a: Account) => typeof a.portalEmail === "string" ? a.portalEmail.trim().toLowerCase() : "";
const validVerifier = (v: unknown): v is string => typeof v === "string" && /^pbkdf2-sha256\$600000\$[a-f0-9]{32}\$[a-f0-9]{64}$/.test(v);
function allowed(a: Account): boolean {
  return a.status === "Active" && a.portalEnabled === true && validVerifier(a.portalPasswordVerifier) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOf(a));
}
export function isOrganizerEmail(email: string): boolean {
  return Boolean(email.trim()) && accounts().some(a => emailOf(a) === email.trim().toLowerCase());
}
export function getOrganizerSession(): OrganizerSession | null {
  if (!DEMO_MODE || typeof window === "undefined") return null;
  try {
    const s: StoredSession = JSON.parse(localStorage.getItem(ORGANIZER_SESSION_KEY) ?? "null");
    if (!s || s.role !== "organizer" || typeof s.loginAt !== "string") return null;
    const matches = accounts().filter(a => emailOf(a) === s.email);
    const a = matches.length === 1 ? matches[0] : undefined;
    if (!a || a.id !== s.id || !allowed(a) || a.portalPasswordVerifier !== s.verifier) return null;
    return { id: a.id, email: emailOf(a), name: a.displayName || a.name, role: "organizer", loginAt: s.loginAt };
  } catch { return null; }
}
export function isOrganizerLoggedIn(): boolean { return getOrganizerSession() !== null; }
export function logoutOrganizer(): void {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(ORGANIZER_SESSION_KEY); } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(ORGANIZER_SESSION_EVENT));
}
export async function signInOrganizer(email: string, password: string): Promise<OrganizerSession> {
  if (!DEMO_MODE) throw new Error("Organizer authentication requires a backend.");
  const normalized = email.trim().toLowerCase();
  const matches = accounts().filter(a => emailOf(a) === normalized);
  const a = matches.length === 1 ? matches[0] : undefined;
  if (!a || !allowed(a) || !validVerifier(a.portalPasswordVerifier)) throw new Error("Invalid credentials or organizer access disabled.");
  const verifier = a.portalPasswordVerifier;
  const [, , saltHex, expected] = verifier.split("$");
  const salt = Uint8Array.from(saltHex.match(/../g)!, b => parseInt(b, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, key, 256);
  const actual = Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
  const latest = accounts().filter(item => emailOf(item) === normalized);
  if (actual !== expected || latest.length !== 1 || latest[0].id !== a.id || !allowed(latest[0]) || latest[0].portalPasswordVerifier !== verifier) throw new Error("Invalid credentials or organizer access disabled.");
  const session: OrganizerSession = { id: a.id, email: normalized, name: a.displayName || a.name, role: "organizer", loginAt: new Date().toISOString() };
  localStorage.setItem(ORGANIZER_SESSION_KEY, JSON.stringify({ ...session, verifier }));
  window.dispatchEvent(new Event(ORGANIZER_SESSION_EVENT));
  return session;
}
export function subscribeOrganizerSession(callback: () => void): () => void {
  const refresh = () => {
    if (!getOrganizerSession()) {
      try { localStorage.removeItem(ORGANIZER_SESSION_KEY); } catch { /* storage unavailable */ }
    }
    callback();
  };
  for (const event of [DATA_EVENT, ORGANIZER_SESSION_EVENT, "storage", "focus"]) window.addEventListener(event, refresh);
  return () => { for (const event of [DATA_EVENT, ORGANIZER_SESSION_EVENT, "storage", "focus"]) window.removeEventListener(event, refresh); };
}
