import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Ticket,
  CalendarDays,
  Star,
  LoaderCircle,
} from "lucide-react";

import { useAuthModal } from "../../contexts/AuthModalContext";
import { DEMO_MODE } from "../../lib/demoMode";

import {
  saveCustomerSession,
  logoutCustomer,
} from "../../lib/customerSession";

import {
  isAdminPreviewCredential,
  isAdminPreviewEmail,
  startAdminPreviewSession,
  logoutAdminPreview,
} from "../../lib/adminPreviewSession";

import {
  isOrganizerEmail,
  signInOrganizer,
  logoutOrganizer,
} from "../../lib/organizerSession";

/* ==========================================================
   VIZHATICKETS — PREMIUM CINEMATIC LOGIN
   ========================================================== */

/* ==========================================================
   ASSETS
   ========================================================== */

const LOGIN_LEFT_IMAGE =
  "/images/auth/login-concert.webp";

const REGISTER_LEFT_IMAGE =
  "/images/auth/register-left-image.png";

const BRAND_LOGO =
  "/images/branding/vizha-logo.png";

/* ==========================================================
   DEVELOPMENT DEMO CREDENTIALS
   ========================================================== */

const DEMO_CUSTOMER_EMAIL =
  "demo@vizhatickets.lk";

const DEMO_CUSTOMER_PASSWORD =
  "Demo@12345";

const REMEMBER_EMAIL_KEY =
  "vizha_remembered_email";

const AUTH_LOGIN_ENDPOINT =
  "/api/auth/login";

/* ==========================================================
   TYPES
   ========================================================== */

interface ServerUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface LoginApiResponse {
  success?: boolean;
  message?: string;
  user?: ServerUser;
}

interface TicketArtworkProps {
  register?: boolean;
  variant?: "login" | "register";
}

/* ==========================================================
   GOOGLE ICON
   ========================================================== */

function GoogleIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M21.35 12.22c0-.71-.06-1.39-.18-2.05H12v3.77h5.24a4.48 4.48 0 0 1-1.95 2.95v2.45h3.15c1.85-1.71 2.91-4.23 2.91-7.12Z"
      />

      <path
        fill="#34A853"
        d="M12 21.75c2.62 0 4.82-.87 6.44-2.41l-3.15-2.45c-.87.58-1.99.92-3.29.92-2.53 0-4.67-1.71-5.44-4.01H3.31v2.52A9.75 9.75 0 0 0 12 21.75Z"
      />

      <path
        fill="#FBBC05"
        d="M6.56 13.8a5.85 5.85 0 0 1 0-3.6V7.68H3.31a9.75 9.75 0 0 0 0 8.64l3.25-2.52Z"
      />

      <path
        fill="#EA4335"
        d="M12 6.19c1.38 0 2.62.48 3.59 1.42l2.8-2.81A9.35 9.35 0 0 0 12 2.25a9.75 9.75 0 0 0-8.69 5.43l3.25 2.52C7.33 7.9 9.47 6.19 12 6.19Z"
      />
    </svg>
  );
}

/* ==========================================================
   REMEMBER EMAIL
   ========================================================== */

function getRememberedEmail(): string {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    return (
      localStorage.getItem(
        REMEMBER_EMAIL_KEY
      ) ?? ""
    );
  } catch {
    return "";
  }
}

function saveRememberedEmail(
  enabled: boolean,
  email: string
) {
  try {
    if (enabled) {
      localStorage.setItem(
        REMEMBER_EMAIL_KEY,
        email
      );
    } else {
      localStorage.removeItem(
        REMEMBER_EMAIL_KEY
      );
    }
  } catch {
    // Optional preference.
  }
}

/* ==========================================================
   BACKEND AUTHENTICATION
   ========================================================== */

async function signInWithBackend(
  email: string,
  password: string
): Promise<ServerUser> {
  let response: Response;

  try {
    response = await fetch(
      AUTH_LOGIN_ENDPOINT,
      {
        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email,
          password,
        }),
      }
    );
  } catch {
    throw new Error(
      "Unable to connect to the sign-in service."
    );
  }

  if (
    response.status === 404 ||
    response.status === 405
  ) {
    throw new Error(
      "Secure sign-in has not been configured yet."
    );
  }

  if (
    response.status === 401 ||
    response.status === 403
  ) {
    throw new Error(
      "Incorrect email address or password."
    );
  }

  if (response.status === 429) {
    throw new Error(
      "Too many sign-in attempts. Please try later."
    );
  }

  if (!response.ok) {
    throw new Error(
      "Unable to sign in. Please try again."
    );
  }

  let result: LoginApiResponse;

  try {
    result =
      (await response.json()) as LoginApiResponse;
  } catch {
    throw new Error(
      "The sign-in service returned an invalid response."
    );
  }

  if (
    result.success !== true ||
    !result.user ||
    typeof result.user.id !== "string" ||
    typeof result.user.name !== "string" ||
    typeof result.user.email !== "string" ||
    typeof result.user.role !== "string"
  ) {
    throw new Error(
      "Your account could not be verified."
    );
  }

  return result.user;
}

/* ==========================================================
   PREMIUM TICKET ARTWORK

   - Original concert background
   - Original golden curved border
   - No additional SVG curves
   - Compact headline positioning
   - Improved separation from heart-shaped hands
   ========================================================== */

export function TicketArtwork({
  register = false,
  variant,
}: TicketArtworkProps) {
  const activeVariant =
    variant ??
    (register ? "register" : "login");

  /* ========================================================
     EXISTING REGISTRATION ARTWORK
     ======================================================== */

  if (activeVariant === "register") {
    return (
      <div
        className="
          relative hidden min-h-142.5
          overflow-hidden bg-[#140b08]
          lg:block
        "
      >
        <img
          src={REGISTER_LEFT_IMAGE}
          alt="VizhaTickets registration event artwork"
          draggable={false}
          loading="eager"
          decoding="async"
          className="
            absolute inset-0 block
            h-full w-full
            object-cover object-center
          "
        />
      </div>
    );
  }

  /* ========================================================
     LOGIN ARTWORK FEATURES
     ======================================================== */

  const features = [
    {
      icon: Ticket,
      title: "Book",
      subtitle: "Events",
    },
    {
      icon: CalendarDays,
      title: "Manage",
      subtitle: "Tickets",
    },
    {
      icon: Star,
      title: "Discover",
      subtitle: "Experiences",
    },
  ];

  /* ========================================================
     CINEMATIC LOGIN ARTWORK
     ======================================================== */

  return (
    <div
      className="
        relative hidden
        min-h-0 min-w-0
        overflow-hidden
        bg-white
        lg:flex lg:flex-col
      "
    >
      {/* ORIGINAL CONCERT BACKGROUND */}

      <img
        src={LOGIN_LEFT_IMAGE}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="eager"
        decoding="async"
        className="
          pointer-events-none
          absolute inset-0
          block h-full w-full
          select-none
          object-fill
        "
      />

      {/* ====================================================
          CORRECTED TOP BRANDING

          Logo and headline moved upwards to avoid
          overlapping the heart-shaped hands.
          ==================================================== */}

      <div
        className="
          relative z-10

          px-8 pt-5 pr-16

          xl:px-10 xl:pt-6 xl:pr-20
        "
      >
        {/* ORIGINAL TAMIL LOGO */}

        <img
          src={BRAND_LOGO}
          alt="VizhaTickets"
          draggable={false}
          className="
            block h-auto

            w-45
            max-h-15
            max-w-full

            xl:w-48.75

            object-contain
            object-left

            select-none

            drop-shadow-[0_3px_12px_rgba(0,0,0,0.4)]
          "
        />

        {/* ==================================================
            CORRECTED CINEMATIC HEADLINE

            Smaller responsive font size.
            Reduced line height.
            Reduced logo-to-headline spacing.
            ================================================== */}

        <h2
          className="
            mt-3

            font-serif

            text-[clamp(1.7rem,2.5vw,2.3rem)]

            font-bold
            leading-[1.08]
            tracking-[-0.035em]

            text-white

            drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)]
          "
        >
          <span className="block">
            Your Next
          </span>

          <span
            className="
              block

              bg-linear-to-r
              from-[#ffe6a3]
              via-[#ffc65c]
              to-[#ff9b22]

              bg-clip-text

              italic
              text-transparent
            "
          >
            Experience
          </span>

          <span className="block">
            Starts Here.
          </span>
        </h2>

        {/* GOLDEN ACCENT */}

        <div
          aria-hidden="true"
          className="
            mt-3
            h-0.5 w-24

            rounded-full

            bg-linear-to-r
            from-[#ffb52b]
            via-[#ffdf8b]
            to-transparent

            shadow-[0_0_12px_#ff8a00]
          "
        />
      </div>

      {/* ====================================================
          FLEXIBLE ARTWORK SPACE

          Keeps the centre of the concert image visible.
          ==================================================== */}

      <div
        aria-hidden="true"
        className="min-h-8 flex-1"
      />

      {/* ====================================================
          BOTTOM EXPERIENCE FEATURES
          ==================================================== */}

      <div
        className="
          relative z-10

          mt-auto
          w-[70%]

          pb-5 pl-5 pr-3 pt-5

          xl:pl-7
        "
      >
        <div className="grid grid-cols-3 gap-2">
          {features.map(
            ({
              icon: Icon,
              title,
              subtitle,
            }) => (
              <div
                key={title}
                className="
                  flex min-w-0
                  flex-col items-center
                  text-center
                "
              >
                <div
                  className="
                    mb-1.5

                    flex h-10 w-10
                    items-center justify-center

                    rounded-full

                    border border-[#ffbd55]/45
                    bg-[#ff9d00]/10

                    text-[#ffd36d]

                    shadow-[0_0_18px_rgba(255,155,0,0.14)]

                    backdrop-blur-sm
                  "
                >
                  <Icon
                    size={20}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </div>

                <span
                  className="
                    text-[12px]
                    font-semibold
                    leading-tight
                    text-white
                  "
                >
                  {title}
                </span>

                <span
                  className="
                    mt-0.5
                    text-[11px]
                    leading-tight
                    text-[#fff1d9]
                  "
                >
                  {subtitle}
                </span>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================
   LOGIN MODAL
   ========================================================== */

export default function LoginModal() {
  const navigate = useNavigate();

  const {
    closeModal,
    openRegister,
  } = useAuthModal();

  /* ========================================================
     STATE
     ======================================================== */

  const [email, setEmail] =
    useState(getRememberedEmail);

  const [password, setPassword] =
    useState("");

  const [rememberMe, setRememberMe] =
    useState(
      () => getRememberedEmail().length > 0
    );

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  /* ========================================================
     EMAIL / PASSWORD LOGIN
     ======================================================== */

  const onLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    const normalizedEmail =
      email.trim().toLowerCase();

    /* EMAIL VALIDATION */

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setError(
        "Please enter a valid email address."
      );

      return;
    }

    /* PASSWORD VALIDATION */

    if (!password) {
      setError(
        "Please enter your password."
      );

      return;
    }

    setIsSubmitting(true);

    try {
      /* ====================================================
         DEMO ADMIN PREVIEW LOGIN
         ==================================================== */

      if (
        DEMO_MODE &&
        isAdminPreviewEmail(normalizedEmail)
      ) {
        if (
          !isAdminPreviewCredential(
            normalizedEmail,
            password
          )
        ) {
          throw new Error(
            "Incorrect email address or password."
          );
        }

        const started =
          startAdminPreviewSession();

        if (!started) {
          throw new Error(
            "Could not start the admin preview session."
          );
        }

        logoutCustomer();
        logoutOrganizer();

        saveRememberedEmail(
          rememberMe,
          normalizedEmail
        );

        setPassword("");

        closeModal();

        navigate("/admin", {
          replace: true,
        });

        return;
      }

      // Reserved customer email takes precedence over organizer records.
      if (
        DEMO_MODE &&
        normalizedEmail !== DEMO_CUSTOMER_EMAIL &&
        normalizedEmail !== "google.demo@vizhatickets.lk" &&
        isOrganizerEmail(normalizedEmail)
      ) {
        await signInOrganizer(normalizedEmail, password);
        logoutAdminPreview();
        logoutCustomer();
        saveRememberedEmail(rememberMe, normalizedEmail);
        setPassword("");
        closeModal();
        navigate("/organizer", { replace: true });
        return;
      }

      /* ====================================================
         DEMO CUSTOMER LOGIN
         ==================================================== */

      if (
        DEMO_MODE &&
        normalizedEmail === DEMO_CUSTOMER_EMAIL &&
        password === DEMO_CUSTOMER_PASSWORD
      ) {
        const saved = saveCustomerSession(
          {
            id: "vizha-demo-customer-001",
            name: "Demo Customer",
            email: DEMO_CUSTOMER_EMAIL,
            role: "customer",
          },
          "email"
        );

        if (!saved) {
          throw new Error(
            "Unable to start your customer session."
          );
        }

        logoutAdminPreview();
        logoutOrganizer();

        saveRememberedEmail(
          rememberMe,
          normalizedEmail
        );

        setPassword("");

        closeModal();

        navigate("/");

        return;
      }

      /* ====================================================
         REAL BACKEND ACCOUNT LOGIN
         ==================================================== */

      if (DEMO_MODE) {
        throw new Error("Incorrect demo email address or password.");
      }

      const user =
        await signInWithBackend(
          normalizedEmail,
          password
        );

      const role =
        user.role.toLowerCase();

      /* ====================================================
         ADMIN / SUPER ADMIN

         Backend must independently authorize
         protected routes and API requests.
         ==================================================== */

      if (
        role === "admin" ||
        role === "super_admin"
      ) {
        saveRememberedEmail(
          rememberMe,
          normalizedEmail
        );

        setPassword("");

        closeModal();

        navigate("/admin", {
          replace: true,
        });

        return;
      }

      /* ====================================================
         FUTURE PRODUCTION CUSTOMER INTEGRATION
         ==================================================== */

      throw new Error(
        "Customer account integration is not configured yet."
      );
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================================================
     GOOGLE DEMO — CUSTOMER ONLY
     ======================================================== */

  const googleDemoLogin = () => {
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      if (!DEMO_MODE) {
        throw new Error(
          "Google sign-in is not configured yet."
        );
      }

      const saved = saveCustomerSession(
        {
          id: "vizha-google-demo-001",
          name: "Google Demo Customer",
          email: "google.demo@vizhatickets.lk",
          role: "customer",
        },
        "google-demo"
      );

      if (!saved) {
        throw new Error(
          "Unable to start Google demo session."
        );
      }

      logoutAdminPreview();
      logoutOrganizer();

      setPassword("");

      closeModal();

      navigate("/");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Google demo login failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================================================
     FORGOT PASSWORD
     ======================================================== */

  const handleForgotPassword = () => {
    closeModal();

    navigate("/forgot-password");
  };

  /* ========================================================
     SHARED INPUT STYLING
     ======================================================== */

  const inputClassName = `
    block h-[44px] w-full

    rounded-[11px]

    border border-[#d9cec5]
    bg-white/55

    pl-11

    text-[16px]
    sm:text-[14px]
    text-[#211b17]

    outline-none

    placeholder:text-[#89817a]

    transition-all duration-200

    hover:border-[#e3a465]

    focus:border-[#ee8b18]
    focus:bg-white
    focus:ring-4
    focus:ring-[#f5a331]/10

    disabled:opacity-60
  `;

  const labelClassName = `
    mb-1.5 block

    text-[13px]
    font-semibold
    leading-tight

    text-[#211b17]
  `;

  /* ========================================================
     PREMIUM LOGIN INTERFACE
     ======================================================== */

  return (
    <div
      className="
        relative grid
        w-full min-w-0
        bg-white

        lg:grid-cols-[47%_53%]
        lg:items-stretch
      "
    >
      {/* ====================================================
          LEFT — CINEMATIC ARTWORK
          ==================================================== */}

      <TicketArtwork variant="login" />

      {/* ====================================================
          RIGHT — PREMIUM AUTHENTICATION FORM
          ==================================================== */}

      <div
        className="
          relative flex min-w-0
          flex-col justify-center

          bg-white

          px-5 pb-6 pt-11

          sm:px-10

          lg:px-8 lg:py-6

          xl:px-11
        "
      >
        {/* FORM CONTENT */}

        <div
          className="
            relative z-10
            mx-auto
            w-full max-w-115
          "
        >
          {/* ORIGINAL TAMIL LOGO */}

          <img
            src={BRAND_LOGO}
            alt="VizhaTickets"
            draggable={false}
            className="
              mx-auto mb-2
              block
              h-auto max-h-17.5
              w-47.5
              max-w-full
              object-contain
              select-none
              sm:w-51.25
            "
          />

          {/* WELCOME HEADING */}

          <div className="text-center">
            <h2
              className="
                text-[clamp(1.8rem,3vw,2.35rem)]
                font-extrabold
                leading-[1.15]
                tracking-[-0.045em]
                text-[#171717]
              "
            >
              Welcome Back.
            </h2>

            <p
              className="
                mt-1.5
                text-[13px]
                font-normal
                leading-relaxed
                text-[#66605b]
                sm:text-[14px]
              "
            >
              {DEMO_MODE
                ? "Demo mode — use demonstration accounts only."
                : "Sign in to continue to VizhaTickets"}
            </p>

            {/* GOLDEN HEADING ACCENT */}

            <div
              aria-hidden="true"
              className="
                mx-auto mt-3
                h-0.5 w-16
                rounded-full
                bg-linear-to-r
                from-[#ff9e00]
                via-[#ffca40]
                to-[#e95808]
              "
            />
          </div>

          {/* =================================================
              LOGIN FORM
              ================================================= */}

          <form
            onSubmit={onLogin}
            noValidate
            aria-busy={isSubmitting}
            className="mt-4 space-y-3"
          >
            {/* EMAIL ADDRESS */}

            <div>
              <label
                htmlFor="vizha-modal-email"
                className={labelClassName}
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute left-3.5 top-1/2
                    -translate-y-1/2
                    text-[#e66a0b]
                  "
                />

                <input
                  id="vizha-modal-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  disabled={isSubmitting}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email"
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? "vizha-login-error"
                      : undefined
                  }
                  className={`
                    ${inputClassName}
                    pr-4
                  `}
                />
              </div>
            </div>

            {/* PASSWORD */}

            <div>
              <label
                htmlFor="vizha-modal-password"
                className={labelClassName}
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute left-3.5 top-1/2
                    -translate-y-1/2
                    text-[#e8890d]
                  "
                />

                <input
                  id="vizha-modal-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? "vizha-login-error"
                      : undefined
                  }
                  className={`
                    ${inputClassName}
                    pr-11
                  `}
                />

                {/* SHOW / HIDE PASSWORD */}

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setShowPassword(
                      (current) => !current
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                  className="
                    absolute right-2 top-1/2
                    -translate-y-1/2

                    flex h-8 w-8
                    items-center justify-center

                    cursor-pointer
                    rounded-full

                    text-[#716963]

                    transition-colors

                    hover:bg-[#ffecd8]
                    hover:text-[#dc700b]

                    focus-visible:outline-2
                    focus-visible:outline-[#ed7b0b]

                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {showPassword ? (
                    <EyeOff
                      size={18}
                      aria-hidden="true"
                    />
                  ) : (
                    <Eye
                      size={18}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            </div>

            {/* =================================================
                REMEMBER EMAIL / FORGOT PASSWORD
                ================================================= */}

            <div
              className="
                flex flex-wrap
                items-center
                justify-between
                gap-x-3 gap-y-2
              "
            >
              <label
                className="
                  flex cursor-pointer
                  items-center gap-2
                  text-[12px]
                  font-medium
                  text-[#39312b]
                "
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setRememberMe(
                      event.target.checked
                    )
                  }
                  className="
                    h-4 w-4
                    cursor-pointer
                    rounded
                    accent-[#ef7908]
                  "
                />

                Remember email
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={isSubmitting}
                className="
                  cursor-pointer
                  text-[12px]
                  font-semibold
                  text-[#d65a09]

                  transition-colors

                  hover:text-[#a93600]
                  hover:underline

                  focus-visible:outline-2
                  focus-visible:outline-[#ed7b0b]

                  disabled:opacity-50
                "
              >
                Forgot password?
              </button>
            </div>

            {/* VALIDATION ERROR */}

            {error && (
              <div
                id="vizha-login-error"
                role="alert"
                className="
                  rounded-lg
                  border border-red-200
                  bg-red-50
                  px-3 py-2
                  text-[12px]
                  leading-snug
                  text-red-700
                "
              >
                {error}
              </div>
            )}

            {/* =================================================
                PREMIUM SIGN IN BUTTON
                ================================================= */}

            <button
              type="submit"
              disabled={isSubmitting}
              className="
                group relative

                flex h-11.5 w-full
                cursor-pointer
                items-center justify-center
                gap-2.5

                overflow-hidden
                rounded-full

                bg-linear-to-r
                from-[#ffa500]
                via-[#f36b00]
                to-[#ce0800]

                text-[15px]
                font-bold
                text-white

                shadow-[0_7px_20px_rgba(221,67,0,0.20)]

                transition-all duration-300

                hover:-translate-y-0.5
                hover:shadow-[0_10px_24px_rgba(221,67,0,0.30)]

                active:scale-[0.98]

                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#ed7b0b]

                disabled:cursor-not-allowed
                disabled:opacity-60
                disabled:transform-none

                motion-reduce:transform-none
              "
            >
              {/* BUTTON LIGHT EFFECT */}

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-0
                  bg-linear-to-b
                  from-white/15
                  to-transparent
                "
              />

              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size={19}
                    aria-hidden="true"
                    className="
                      animate-spin
                      motion-reduce:animate-none
                    "
                  />

                  Signing In...
                </>
              ) : (
                <>
                  Sign In

                  <ArrowRight
                    size={21}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="
                      transition-transform
                      duration-300
                      group-hover:translate-x-1
                      motion-reduce:transform-none
                    "
                  />
                </>
              )}
            </button>
          </form>

          {/* =================================================
              SOCIAL LOGIN DIVIDER
              ================================================= */}

          <div
            className="
              my-3 flex
              items-center gap-3
            "
          >
            <div
              className="
                h-px flex-1
                bg-[#dfd4cb]
              "
            />

            <span
              className="
                shrink-0
                text-[11px]
                text-[#77706a]
              "
            >
              or continue with
            </span>

            <div
              className="
                h-px flex-1
                bg-[#dfd4cb]
              "
            />
          </div>

          {/* =================================================
              GOOGLE SIGN IN
              ================================================= */}

          <button
            type="button"
            disabled={
              isSubmitting ||
              !DEMO_MODE
            }
            onClick={googleDemoLogin}
            title={
              DEMO_MODE
                ? "Google demo customer sign-in"
                : "Google sign-in is not configured yet"
            }
            className="
              flex h-11 w-full

              cursor-pointer
              items-center justify-center
              gap-2.5

              rounded-full

              border border-[#ded4cc]
              bg-white

              text-[13px]
              font-semibold
              text-[#28221e]

              shadow-[0_3px_10px_rgba(30,15,0,0.04)]

              transition-all duration-300

              hover:-translate-y-0.5
              hover:border-[#e8a967]
              hover:shadow-md

              active:scale-[0.98]

              disabled:cursor-not-allowed
              disabled:opacity-60
              disabled:transform-none

              focus-visible:outline-2
              focus-visible:outline-[#ed7b0b]

              motion-reduce:transform-none
            "
          >
            <GoogleIcon />

            Continue with Google

            {DEMO_MODE && (
              <span
                className="
                  text-[10px]
                  font-medium
                  text-[#a66b24]
                "
              >
                (Demo)
              </span>
            )}
          </button>

          {!DEMO_MODE && (
            <p
              className="
                mt-1.5
                text-center
                text-[11px]
                text-[#81756b]
              "
            >
              Google sign-in coming soon.
            </p>
          )}

          {/* =================================================
              CREATE ACCOUNT
              ================================================= */}

          <div
            className="
              mt-3
              text-center
              text-[13px]
              leading-relaxed
              text-[#514942]
            "
          >
            Don't have an account?{" "}

            <button
              type="button"
              onClick={openRegister}
              disabled={isSubmitting}
              className="
                ml-1
                cursor-pointer
                font-bold
                text-[#dc5106]

                transition-colors

                hover:text-[#ae3100]
                hover:underline

                focus-visible:outline-2
                focus-visible:outline-[#e8790b]

                disabled:opacity-50
              "
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}