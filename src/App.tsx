import {
  lazy,
  Suspense,
  useEffect,
  type ReactNode,
} from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

/* ==========================================================
   PUBLIC WEBSITE PAGES
========================================================== */

import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import EventsPage from "./pages/EventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import CategoriesPage from "./pages/CategoriesPage";
import CategoryDetailPage from "./pages/CategoryDetailPage";

/* ==========================================================
   CONTACT AND ORGANIZER REQUEST
========================================================== */

import OrganizerRequestPage from "./pages/OrganizerRequestPage";

/* ==========================================================
   CUSTOMER AUTHENTICATION PAGES
========================================================== */

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

/* ==========================================================
   CUSTOMER ACCOUNT PAGES
========================================================== */

import CustomerDashboard from "./pages/CustomerDashboard";
import MyTicketsPage from "./pages/MyTicketsPage";
import MobileProfilePage from "./pages/MobileProfilePage";
import MobileBottomNav from "./components/navigation/MobileBottomNav";

/* ==========================================================
   BOOKING PAGES
========================================================== */

import CheckoutPage from "./pages/CheckoutPage";
import BookingSuccessPage from "./pages/BookingSuccessPage";

/* ==========================================================
   SHARED DEMO MODE CONFIGURATION
========================================================== */

import { DEMO_MODE } from "./lib/demoMode";

/* ==========================================================
   CUSTOMER SESSION
========================================================== */

import {
  useCustomerSession,
} from "./lib/customerSession";

/* ==========================================================
   GLOBAL AUTHENTICATION MODAL
========================================================== */

import {
  AuthModalProvider,
} from "./contexts/AuthModalContext";

import AuthModal from "./components/auth/AuthModal";

/* ==========================================================
   GLOBAL LOCATION CONTEXT
========================================================== */

import {
  LocationProvider,
} from "./contexts/LocationContext";

/* ==========================================================
   ADMIN ROUTE GUARD
========================================================== */

import AdminGuard from "./admin/AdminGuard";
import OrganizerGuard from "./components/auth/OrganizerGuard";

/* ==========================================================
   LEGAL & POLICY PAGES
========================================================== */

const TermsPage = lazy(
  () => import("./pages/TermsPage")
);

const PrivacyPolicyPage = lazy(
  () => import("./pages/PrivacyPolicyPage")
);

/* ==========================================================
   ADMIN DASHBOARD — DEMO MODE

   Supports:
   - Localhost development
   - Explicitly enabled Cloudflare demo deployments

   Mock data only.
   Not real production authorization.
========================================================== */

const AdminApp = DEMO_MODE
  ? lazy(() => import("./admin/AdminApp"))
  : null;

/* ==========================================================
   ORGANIZER DASHBOARD — DEMO MODE
========================================================== */

const OrganizerApp = DEMO_MODE
  ? lazy(() => import("./organizer/OrganizerApp"))
  : null;

/* ==========================================================
   SHARED PAGE LOADING COMPONENT
========================================================== */

function PageLoading({
  title = "VizhaTickets",
  message = "Loading page...",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div
      role="status"
      className="
        flex min-h-screen w-full
        flex-col items-center
        justify-center gap-4

        bg-[#fffaf2] px-6
        text-center
      "
    >
      <div
        aria-hidden="true"
        className="
          h-10 w-10 animate-spin
          rounded-full border-4

          border-[#f0dfc9]
          border-t-[#c9790b]

          motion-reduce:animate-none
        "
      />

      <div>
        <h2
          className="
            text-lg font-bold
            text-[#30251b]
          "
        >
          {title}
        </h2>

        <p
          className="
            mt-2 text-sm
            text-[#958473]
          "
        >
          {message}
        </p>
      </div>
    </div>
  );
}

/* ==========================================================
   SCROLL TO TOP
========================================================== */

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname]);

  return null;
}

/* ==========================================================
   CUSTOMER ROUTE GUARD

   Persistent demo customer sessions.
   No time-based session expiration.
========================================================== */

interface CustomerRouteProps {
  children: ReactNode;
}

function CustomerRoute({
  children,
}: CustomerRouteProps) {
  const { isAuthenticated } =
    useCustomerSession();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

/* ==========================================================
   CONTACT / ORGANIZER ENQUIRY ROUTE
========================================================== */

function EnquiryPageRoute() {
  const { pathname } = useLocation();

  return (
    <OrganizerRequestPage
      key={pathname}
    />
  );
}

/* ==========================================================
   ADMIN DEMO ROUTE

   AdminGuard validates the frontend demo session.
========================================================== */

function AdminPreviewRoute() {
  if (
    !DEMO_MODE ||
    AdminApp === null
  ) {
    return <Navigate to="/" replace />;
  }

  return (
    <Suspense
      fallback={
        <PageLoading
          title="VizhaTickets Admin"
          message="Loading dashboard..."
        />
      }
    >
      <AdminApp />
    </Suspense>
  );
}

/* ==========================================================
   ORGANIZER DEMO ROUTE
========================================================== */

function OrganizerPreviewRoute() {
  if (!DEMO_MODE || OrganizerApp === null) {
    return <Navigate to="/" replace />;
  }

  return (
    <Suspense
      fallback={
        <PageLoading
          title="VizhaTickets Organizer"
          message="Loading organizer dashboard..."
        />
      }
    >
      <OrganizerApp />
    </Suspense>
  );
}

/* ==========================================================
   MAIN WEBSITE ROUTES
========================================================== */

function AppRoutes() {
  return (
    <Routes>
      {/* HOME PAGE */}

      <Route
        path="/"
        element={<HomePage />}
      />

      {/* ABOUT PAGE */}

      <Route
        path="/about"
        element={<AboutPage />}
      />

      {/* EVENTS LISTING */}

      <Route
        path="/events"
        element={<EventsPage />}
      />

      {/* EVENT DETAILS */}

      <Route
        path="/events/:slug"
        element={<EventDetailsPage />}
      />

      {/* LEGACY EVENT DETAILS ROUTE */}

      <Route
        path="/event/:slug"
        element={<EventDetailsPage />}
      />

      {/* EVENT CATEGORIES */}

      <Route
        path="/categories"
        element={<CategoriesPage />}
      />

      {/* INDIVIDUAL CATEGORY */}

      <Route
        path="/categories/:slug"
        element={<CategoryDetailPage />}
      />

      {/* CONTACT US */}

      <Route
        path="/contact"
        element={<EnquiryPageRoute />}
      />

      {/* ORGANIZER REQUEST */}

      <Route
        path="/organizer-request"
        element={<EnquiryPageRoute />}
      />

      {/* CUSTOMER LOGIN */}

      <Route
        path="/login"
        element={<LoginPage />}
      />

      {/* CUSTOMER REGISTRATION */}

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      {/* FORGOT PASSWORD */}

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      {/* PUBLIC MOBILE PROFILE — guests and signed-in customers */}
      <Route path="/mobile-profile" element={<MobileProfilePage />} />

      {/* CUSTOMER PROFILE */}

      <Route
        path="/profile"
        element={
          <CustomerRoute>
            <CustomerDashboard />
          </CustomerRoute>
        }
      />

      {/* CUSTOMER DASHBOARD ALIAS */}

      <Route
        path="/dashboard"
        element={
          <Navigate
            to="/profile"
            replace
          />
        }
      />

      {/* MY TICKETS */}

      <Route
        path="/my-tickets"
        element={
          <CustomerRoute>
            <MyTicketsPage />
          </CustomerRoute>
        }
      />

      {/* LEGACY MY BOOKINGS REDIRECT */}

      <Route
        path="/my-bookings"
        element={
          <CustomerRoute>
            <Navigate
              to="/my-tickets"
              replace
            />
          </CustomerRoute>
        }
      />

      {/* CHECKOUT */}

      <Route
        path="/checkout"
        element={<CheckoutPage />}
      />

      {/* BOOKING SUCCESS */}

      <Route
        path="/booking-success"
        element={<BookingSuccessPage />}
      />

      {/* TERMS & CONDITIONS */}

      <Route
        path="/terms-and-conditions"
        element={
          <Suspense
            fallback={
              <PageLoading
                message="Loading Terms & Conditions..."
              />
            }
          >
            <TermsPage />
          </Suspense>
        }
      />

      {/* TERMS SHORT URL */}

      <Route
        path="/terms"
        element={
          <Navigate
            to="/terms-and-conditions"
            replace
          />
        }
      />

      {/* PRIVACY POLICY */}

      <Route
        path="/privacy-policy"
        element={
          <Suspense
            fallback={
              <PageLoading
                message="Loading Privacy Policy..."
              />
            }
          >
            <PrivacyPolicyPage />
          </Suspense>
        }
      />

      {/* PRIVACY POLICY SHORT URL */}

      <Route
        path="/privacy"
        element={
          <Navigate
            to="/privacy-policy"
            replace
          />
        }
      />

      {/* ====================================================
          ADMIN DASHBOARD — DEMO MODE

          Available on localhost and Cloudflare when
          VITE_DEMO_MODE=true.

          Requires a valid frontend admin demo session.
          ==================================================== */}

      {DEMO_MODE && (
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminPreviewRoute />
            </AdminGuard>
          }
        />
      )}

      {/* ORGANIZER DASHBOARD — DEMO MODE */}

      {DEMO_MODE && (
        <Route
          path="/organizer/*"
          element={
            <OrganizerGuard>
              <OrganizerPreviewRoute />
            </OrganizerGuard>
          }
        />
      )}

      {/* FALLBACK ROUTE */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}

/* ==========================================================
   APPLICATION CONTENT

   Mobile navigation is enabled only on eligible public routes.
========================================================== */

function AppContent() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const showMobileNavigation =
    !/^\/(admin|organizer|checkout|booking-success|login|register|forgot-password|event)(\/|$)/.test(path) &&
    !/^\/events\/.+/.test(path);

  return (
    <>
      <ScrollToTop />
      <div
        className={
          showMobileNavigation && path !== "/mobile-profile"
            ? "pb-[calc(84px+env(safe-area-inset-bottom,0px))] md:pb-0"
            : undefined
        }
      >
        <AppRoutes />
      </div>
      {showMobileNavigation && <MobileBottomNav />}
      <AuthModal />
    </>
  );
}

/* ==========================================================
   MAIN APPLICATION

   BrowserRouter
     └── LocationProvider
          └── AuthModalProvider
               └── AppContent
                    ├── ScrollToTop
                    ├── AppRoutes
                    ├── MobileBottomNav (eligible routes)
                    └── AuthModal
========================================================== */

export default function App() {
  return (
    <BrowserRouter>
      <LocationProvider>
        <AuthModalProvider>
          <AppContent />
        </AuthModalProvider>
      </LocationProvider>
    </BrowserRouter>
  );
}