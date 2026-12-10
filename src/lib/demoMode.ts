/**
 * VIZHATICKETS — FRONTEND DEMO MODE
 *
 * For mock-data demonstrations only.
 * This is not secure production authentication.
 */

export const DEMO_MODE =
  import.meta.env.DEV ||
  import.meta.env.VITE_DEMO_MODE === "true";