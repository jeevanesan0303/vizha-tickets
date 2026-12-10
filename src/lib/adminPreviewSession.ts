import { DEMO_MODE } from "./demoMode";

/* ==========================================================
   VIZHATICKETS — ADMIN DEMO SESSION

   FRONTEND DEMONSTRATION ONLY

   - No session expiry
   - Persistent browser session
   - Supports localhost and Cloudflare demo deployments
   - Manual logout
   - Mock data only
========================================================== */

export const ADMIN_PREVIEW_SESSION_KEY =
  "vizha_admin_preview_session";

export const ADMIN_PREVIEW_EVENT =
  "vizha-admin-preview-changed";

/* ==========================================================
   DEMO CREDENTIALS
========================================================== */

const PREVIEW_EMAIL =
  "admin.preview@vizhatickets.test";

const PREVIEW_PASSWORD =
  "PreviewOnly@2026";

/* ==========================================================
   SESSION TYPE
========================================================== */

export interface AdminPreviewSession {
  id: string;
  email: string;
  name: string;
  role: "admin_preview";
  loginAt: string;
}

/* ==========================================================
   READ ADMIN DEMO SESSION

   No time-based session expiration.
========================================================== */

function readSession(): AdminPreviewSession | null {
  if (!DEMO_MODE) return null;

  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(
      ADMIN_PREVIEW_SESSION_KEY
    );

    if (!raw) return null;

    const data: unknown = JSON.parse(raw);

    if (
      typeof data !== "object" ||
      data === null ||
      Array.isArray(data)
    ) {
      return null;
    }

    const session = data as Record<string, unknown>;

    if (
      session.role !== "admin_preview" ||
      typeof session.id !== "string" ||
      typeof session.email !== "string" ||
      typeof session.name !== "string" ||
      typeof session.loginAt !== "string"
    ) {
      return null;
    }

    return session as unknown as AdminPreviewSession;
  } catch {
    return null;
  }
}

/* ==========================================================
   VALIDATE ADMIN DEMO CREDENTIALS
========================================================== */

export function isAdminPreviewCredential(
  email: string,
  password: string
): boolean {
  return (
    DEMO_MODE &&
    email.trim().toLowerCase() === PREVIEW_EMAIL &&
    password === PREVIEW_PASSWORD
  );
}

/* ==========================================================
   CHECK ADMIN DEMO EMAIL
========================================================== */

export function isAdminPreviewEmail(
  email: string
): boolean {
  return (
    DEMO_MODE &&
    email.trim().toLowerCase() === PREVIEW_EMAIL
  );
}

/* ==========================================================
   START ADMIN DEMO SESSION
========================================================== */

export function startAdminPreviewSession(): boolean {
  if (!DEMO_MODE) return false;

  if (typeof window === "undefined") return false;

  const session: AdminPreviewSession = {
    id: "vizha-admin-preview-001",
    email: PREVIEW_EMAIL,
    name: "Admin Preview",
    role: "admin_preview",
    loginAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(
      ADMIN_PREVIEW_SESSION_KEY,
      JSON.stringify(session)
    );

    window.dispatchEvent(
      new Event(ADMIN_PREVIEW_EVENT)
    );

    return true;
  } catch {
    return false;
  }
}

/* ==========================================================
   GET CURRENT ADMIN DEMO SESSION
========================================================== */

export function getAdminPreviewSession():
  AdminPreviewSession | null {
  return readSession();
}

/* ==========================================================
   CHECK ADMIN DEMO LOGIN STATUS
========================================================== */

export function isAdminPreviewLoggedIn(): boolean {
  return readSession() !== null;
}

/* ==========================================================
   LOGOUT ADMIN DEMO SESSION
========================================================== */

export function logoutAdminPreview(): void {
  try {
    localStorage.removeItem(
      ADMIN_PREVIEW_SESSION_KEY
    );
  } catch {
    // Local storage may be unavailable.
  }

  try {
    sessionStorage.removeItem(
      ADMIN_PREVIEW_SESSION_KEY
    );
  } catch {
    // Remove any previous session storage data.
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(ADMIN_PREVIEW_EVENT)
    );
  }
}