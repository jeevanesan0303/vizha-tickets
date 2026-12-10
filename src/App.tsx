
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

/* ==========================================================
   BOOKING PAGES
   ========================================================== */

import CheckoutPage from "./pages/CheckoutPage";
import BookingSuccessPage from "./pages/BookingSuccessPage";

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
   MOBILE BOTTOM NAVIGATION
   ========================================================== */

import MobileBottomNav from "./components/navigation/MobileBottomNav";

/* ==========================================================
   ADMIN ROUTE GUARD
   ========================================================== */

import AdminGuard from "./admin/AdminGuard";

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
   ADMIN DASHBOARD — DEVELOPMENT ONLY
   ========================================================== */

const AdminApp = import.meta.env.DEV
  ? lazy(() => import("./admin/AdminApp"))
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

   Existing frontend session protection.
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
   ADMIN PREVIEW ROUTE
   ========================================================== */

function AdminPreviewRoute() {
  if (
    !import.meta.env.DEV ||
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
   MOBILE NAVIGATION ROUTE CONFIGURATION

   Bottom navigation is excluded from:
   - Admin dashboard
   - Checkout
   - Booking success
   - Standalone login
   - Standalone registration
   - Forgot password

   Existing page functionality is not modified.
   ========================================================== */

const MOBILE_NAV_HIDDEN_ROUTES = [
  "/admin",
  "/checkout",
  "/booking-success",
  "/login",
  "/register",
  "/forgot-password",
];

function shouldShowMobileNavigation(
  pathname: string
): boolean {
  const normalizedPath =
    pathname.replace(/\/+$/, "") || "/";

  return !MOBILE_NAV_HIDDEN_ROUTES.some(
    (route) =>
      normalizedPath === route ||
      normalizedPath.startsWith(`${route}/`)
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

      {/* ADMIN DASHBOARD — DEVELOPMENT ONLY */}

      {import.meta.env.DEV && (
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminPreviewRoute />
            </AdminGuard>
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
   RESPONSIVE APPLICATION CONTENT

   Adds bottom spacing only on pages where
   mobile navigation is enabled.

   Desktop pages remain unaffected.
   ========================================================== */

function AppContent() {
  const { pathname } = useLocation();

  const showMobileNavigation =
    shouldShowMobileNavigation(pathname);

  return (
    <>
      {/* AUTOMATIC SCROLL RESTORATION */}

      <ScrollToTop />

      {/* APPLICATION ROUTES */}

      {showMobileNavigation ? (
        <div
          className="
            vizha-has-bottom-nav
            w-full min-w-0
          "
        >
          <AppRoutes />
        </div>
      ) : (
        <AppRoutes />
      )}

      {/* MOBILE BOTTOM NAVIGATION */}

      {showMobileNavigation && (
        <MobileBottomNav />
      )}

      {/* EXISTING GLOBAL AUTHENTICATION MODAL */}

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
                    ├── MobileBottomNav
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
