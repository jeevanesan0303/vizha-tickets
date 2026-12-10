import { useSyncExternalStore } from "react";
import { DEMO_MODE } from "./demoMode";

/* ==========================================================
   VIZHATICKETS — CUSTOMER SESSION MANAGEMENT

   FRONTEND DEMONSTRATION ONLY

   - No session expiration
   - Persistent localStorage sessions
   - Customer and Google demo login
   - Automatic session restoration
   - Immediate login/logout updates
   - Customer profile editing
   - International telephone validation
   - Future backend integration preserved

   SECURITY:
   Browser storage is not secure authentication.
   Never use demo sessions to authorize real payments,
   ticket issuance or administrative operations.
========================================================== */

/* ==========================================================
   STORAGE KEYS
========================================================== */

export const CUSTOMER_SESSION_KEY =
  "vizha_mock_session";

export const CUSTOMER_USER_KEY =
  "vizha_mock_user";

export const CUSTOMER_SESSION_EVENT =
  "vizha-customer-session-changed";

/* ==========================================================
   CUSTOMER TYPES
========================================================== */

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: "customer";
  phone?: string;
}

export type CustomerAuthProvider =
  | "email"
  | "google-demo";

export interface CustomerSession {
  isAuthenticated: boolean;
  user: Customer;
  provider?: CustomerAuthProvider | string;
  mode?: string;
  loginAt?: string;
}

export interface CustomerSessionState {
  customer: Customer | null;
  isAuthenticated: boolean;
  session: CustomerSession | null;
}

export interface UpdateCustomerProfileInput {
  name?: string;
  phone?: string;
}

/* ==========================================================
   FUTURE BACKEND AUTHENTICATION TYPES
========================================================== */

export type AccountRole =
  | "customer"
  | "admin"
  | "super_admin"
  | "event_manager"
  | "booking_manager"
  | "finance_manager";

export interface VerifiedAccount {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
}

export interface VerifiedAuthResponse {
  authenticated: boolean;
  user?: VerifiedAccount;
}

/* ==========================================================
   SAFE PERSISTENT BROWSER STORAGE

   localStorage keeps the customer logged in after:
   - Page refresh
   - Browser restart
   - Computer restart

   No time-based expiration.
========================================================== */

function getStorage(): Storage | null {
  if (!DEMO_MODE) {
    return null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/* ==========================================================
   TYPE GUARDS
========================================================== */

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isNonEmptyString(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

/* ==========================================================
   CUSTOMER VALIDATION

   Only customer roles are accepted.
========================================================== */

function isValidCustomer(
  value: unknown
): value is Customer {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.email) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      value.email
    ) &&
    value.role === "customer" &&
    (
      value.phone === undefined ||
      typeof value.phone === "string"
    )
  );
}

/* ==========================================================
   PARSE CUSTOMER SESSION

   NO SESSION TIME LIMIT

   loginAt is retained for informational purposes only.
   It does not determine session validity.
========================================================== */

function parseSession(
  raw: string | null
): CustomerSession | null {
  if (!DEMO_MODE || !raw) {
    return null;
  }

  try {
    const parsed: unknown =
      JSON.parse(raw);

    if (!isRecord(parsed)) {
      return null;
    }

    if (
      parsed.isAuthenticated !== true ||
      !isValidCustomer(parsed.user)
    ) {
      return null;
    }

    /* Reject administrator roles */

    if (parsed.user.role !== "customer") {
      return null;
    }

    /* Sanitize customer data */

    const customer: Customer = {
      id: parsed.user.id.trim(),

      name: parsed.user.name.trim(),

      email: parsed.user.email
        .trim()
        .toLowerCase(),

      role: "customer",

      phone:
        typeof parsed.user.phone === "string"
          ? parsed.user.phone
          : "",
    };

    const session: CustomerSession = {
      isAuthenticated: true,
      user: customer,
    };

    /*
     * Retain login timestamp when available.
     * Never expire the session based on this timestamp.
     */

    if (
      typeof parsed.loginAt === "string"
    ) {
      session.loginAt = parsed.loginAt;
    }

    if (
      typeof parsed.provider === "string"
    ) {
      session.provider =
        parsed.provider;
    }

    if (
      typeof parsed.mode === "string"
    ) {
      session.mode =
        parsed.mode;
    }

    return session;
  } catch {
    return null;
  }
}

/* ==========================================================
   REACT EXTERNAL STORE

   Compatible with React useSyncExternalStore.

   Uses stable raw localStorage snapshots.
   Supports session updates across browser tabs.
========================================================== */

function subscribe(
  callback: () => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleChange = () => {
    callback();
  };

  window.addEventListener(
    CUSTOMER_SESSION_EVENT,
    handleChange
  );

  window.addEventListener(
    "storage",
    handleChange
  );

  return () => {
    window.removeEventListener(
      CUSTOMER_SESSION_EVENT,
      handleChange
    );

    window.removeEventListener(
      "storage",
      handleChange
    );
  };
}

/* ==========================================================
   GET SESSION SNAPSHOT
========================================================== */

function getSnapshot(): string | null {
  const storage = getStorage();

  if (!storage) {
    return null;
  }

  try {
    return storage.getItem(
      CUSTOMER_SESSION_KEY
    );
  } catch {
    return null;
  }
}

function getServerSnapshot(): null {
  return null;
}

/* ==========================================================
   NOTIFY CUSTOMER SESSION CHANGED
========================================================== */

export function notifyCustomerSessionChanged(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new Event(
      CUSTOMER_SESSION_EVENT
    )
  );
}

/* ==========================================================
   GET CURRENT CUSTOMER SESSION
========================================================== */

export function getCustomerSession():
  CustomerSession | null {
  return parseSession(
    getSnapshot()
  );
}

/* ==========================================================
   GET CURRENT CUSTOMER
========================================================== */

export function getCurrentCustomer():
  Customer | null {
  const session =
    getCustomerSession();

  return session?.user ?? null;
}

/* ==========================================================
   CHECK CUSTOMER LOGIN STATUS
========================================================== */

export function isCustomerLoggedIn(): boolean {
  return getCurrentCustomer() !== null;
}

/* ==========================================================
   SAVE CUSTOMER DEMO SESSION

   Sessions remain active indefinitely until logout
   or browser storage is cleared.

   This function never creates an administrator session.
========================================================== */

export function saveCustomerSession(
  customer: Customer,
  provider: CustomerAuthProvider = "email"
): boolean {
  if (!DEMO_MODE) {
    return false;
  }

  const storage = getStorage();

  if (!storage) {
    return false;
  }

  if (!isValidCustomer(customer)) {
    return false;
  }

  const sanitizedCustomer: Customer = {
    id: customer.id.trim(),

    name: customer.name.trim(),

    email: customer.email
      .trim()
      .toLowerCase(),

    role: "customer",

    phone:
      customer.phone?.trim() ?? "",
  };

  const session: CustomerSession = {
    user: sanitizedCustomer,

    isAuthenticated: true,

    loginAt:
      new Date().toISOString(),

    provider,

    mode: "demo",
  };

  try {
    storage.setItem(
      CUSTOMER_USER_KEY,
      JSON.stringify(
        sanitizedCustomer
      )
    );

    storage.setItem(
      CUSTOMER_SESSION_KEY,
      JSON.stringify(
        session
      )
    );

    notifyCustomerSessionChanged();

    return true;
  } catch (error) {
    console.error(
      "VizhaTickets customer session save error:",
      error
    );

    return false;
  }
}

/* ==========================================================
   UPDATE CUSTOMER PROFILE

   Supported fields:
   - Customer name
   - International telephone number

   Customer email cannot be edited here.
========================================================== */

export function updateCustomerProfile(
  updates: UpdateCustomerProfileInput
): boolean {
  const storage = getStorage();

  if (!storage) {
    return false;
  }

  const existingSession =
    getCustomerSession();

  if (!existingSession) {
    return false;
  }

  const currentCustomer =
    existingSession.user;

  /* ========================================================
     VALIDATE CUSTOMER NAME
  ======================================================== */

  const nextName =
    updates.name !== undefined
      ? updates.name.trim()
      : currentCustomer.name;

  if (nextName.length < 2) {
    return false;
  }

  /* ========================================================
     VALIDATE CUSTOMER PHONE NUMBER
  ======================================================== */

  const nextPhone =
    updates.phone !== undefined
      ? updates.phone.trim()
      : currentCustomer.phone ?? "";

  if (nextPhone) {
    const digits =
      nextPhone.replace(
        /[\s()+-]/g,
        ""
      );

    if (
      !/^\d{7,15}$/.test(
        digits
      )
    ) {
      return false;
    }
  }

  /* ========================================================
     UPDATE CUSTOMER INFORMATION
  ======================================================== */

  const updatedCustomer: Customer = {
    ...currentCustomer,

    name: nextName,

    phone: nextPhone,

    role: "customer",
  };

  const updatedSession: CustomerSession = {
    ...existingSession,

    user: updatedCustomer,
  };

  try {
    storage.setItem(
      CUSTOMER_USER_KEY,
      JSON.stringify(
        updatedCustomer
      )
    );

    storage.setItem(
      CUSTOMER_SESSION_KEY,
      JSON.stringify(
        updatedSession
      )
    );

    notifyCustomerSessionChanged();

    return true;
  } catch (error) {
    console.error(
      "VizhaTickets customer profile update error:",
      error
    );

    return false;
  }
}

/* ==========================================================
   CLEAR CUSTOMER DEMO SESSION

   Removes current persistent sessions and any older
   sessionStorage-based customer sessions.

   Other application storage remains untouched.
========================================================== */

function clearDemoCustomerSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  /* Clear persistent customer session */

  try {
    window.localStorage.removeItem(
      CUSTOMER_SESSION_KEY
    );

    window.localStorage.removeItem(
      CUSTOMER_USER_KEY
    );
  } catch {
    // Browser storage might be unavailable.
  }

  /* Clear previous sessionStorage data */

  try {
    window.sessionStorage.removeItem(
      CUSTOMER_SESSION_KEY
    );

    window.sessionStorage.removeItem(
      CUSTOMER_USER_KEY
    );
  } catch {
    // Browser storage might be unavailable.
  }
}

/* ==========================================================
   CUSTOMER LOGOUT
========================================================== */

export function logoutCustomer(): void {
  clearDemoCustomerSession();

  notifyCustomerSessionChanged();
}

/* ==========================================================
   FUTURE VERIFIED BACKEND AUTHENTICATION

   Backend endpoint:
   GET /api/auth/me

   Not called by this function in demo mode.

   Retained for future real authentication integration.
========================================================== */

export async function getVerifiedAccount():
  Promise<VerifiedAccount | null> {

  /*
   * No backend currently exists.
   * Prevent unnecessary API requests in demo mode.
   *
   * Demo accounts must not be treated as
   * server-verified accounts.
   */

  if (DEMO_MODE) {
    return null;
  }

  try {
    const response = await fetch(
      "/api/auth/me",
      {
        method: "GET",

        credentials: "include",

        cache: "no-store",

        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const data: unknown =
      await response.json();

    if (!isRecord(data)) {
      return null;
    }

    if (
      data.authenticated !== true ||
      !isRecord(data.user)
    ) {
      return null;
    }

    const user = data.user;

    if (
      !isNonEmptyString(user.id) ||
      !isNonEmptyString(user.name) ||
      !isNonEmptyString(user.email) ||
      !isNonEmptyString(user.role)
    ) {
      return null;
    }

    const allowedRoles: AccountRole[] = [
      "customer",
      "admin",
      "super_admin",
      "event_manager",
      "booking_manager",
      "finance_manager",
    ];

    if (
      !allowedRoles.includes(
        user.role as AccountRole
      )
    ) {
      return null;
    }

    return {
      id: user.id,

      name: user.name,

      email: user.email,

      role: user.role as AccountRole,
    };
  } catch {
    return null;
  }
}

/* ==========================================================
   ADMIN ROLE HELPERS

   Role classification only.
   These functions do not authorize administrative access.
========================================================== */

export function isAdminRole(
  role: string | null | undefined
): boolean {
  return (
    role === "admin" ||
    role === "super_admin"
  );
}

/* ==========================================================
   STAFF ROLE HELPER
========================================================== */

export function isStaffRole(
  role: string | null | undefined
): boolean {
  return (
    isAdminRole(role) ||
    role === "event_manager" ||
    role === "booking_manager" ||
    role === "finance_manager"
  );
}

/* ==========================================================
   REACT CUSTOMER SESSION HOOK

   Compatible with:
   - LoginModal
   - RegisterModal
   - Header
   - CustomerMenu
   - Customer profile
   - My Tickets
========================================================== */

export function useCustomerSession() {
  const raw =
    useSyncExternalStore(
      subscribe,
      getSnapshot,
      getServerSnapshot
    );

  const session =
    parseSession(raw);

  const customer =
    session?.user ?? null;

  return {
    customer,

    isAuthenticated:
      customer !== null,

    session,

    provider:
      session?.provider ?? null,

    loginAt:
      session?.loginAt ?? null,
  };
}