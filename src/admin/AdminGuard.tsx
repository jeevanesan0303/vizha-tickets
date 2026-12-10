import {
  type ReactNode,
} from "react";

import {
  Navigate,
} from "react-router-dom";

import {
  DEMO_MODE,
} from "../lib/demoMode";

import {
  isAdminPreviewLoggedIn,
} from "../lib/adminPreviewSession";

/* ==========================================================
   VIZHATICKETS — ADMIN DEMO ROUTE GUARD

   - Localhost support
   - Cloudflare demo support
   - Persistent admin session
   - No session time limit
   - Frontend mock authentication only
========================================================== */

interface AdminGuardProps {
  children: ReactNode;
}

export default function AdminGuard({
  children,
}: AdminGuardProps) {

  // Allow admin access only when demo mode is enabled.
  if (!DEMO_MODE) {
    return <Navigate to="/" replace />;
  }

  // Check the persistent admin demo session.
  if (!isAdminPreviewLoggedIn()) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}