import { useSyncExternalStore, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { isOrganizerLoggedIn, subscribeOrganizerSession } from "../../lib/organizerSession";

export default function OrganizerGuard({ children }: { children: ReactNode }) {
  const allowed = useSyncExternalStore(subscribeOrganizerSession, isOrganizerLoggedIn, () => false);
  return allowed ? <>{children}</> : <Navigate to="/" replace />;
}
