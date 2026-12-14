import { useState, useRef, useLayoutEffect, useId, type ComponentType, type FormEvent } from "react";

import PhoneInput, {
  isValidPhoneNumber,
  getCountryCallingCode,
  type Country,
} from "react-phone-number-input";

import "react-phone-number-input/style.css";

import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  CalendarDays,
  Ticket,
  Star,
} from "lucide-react";

import { useAuthModal } from "../../contexts/AuthModalContext";
import { DEMO_MODE } from "../../lib/demoMode";

import {
  saveCustomerSession,
  type Customer,
} from "../../lib/customerSession";

/* ==========================================================
   VIZHATICKETS — PREMIUM REGISTRATION MODAL
   ========================================================== */

interface CountryPickerProps {
  value?: Country;
  onChange: (value?: Country) => void;
  options: { value?: Country; label: string; divider?: boolean }[];
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  iconComponent: ComponentType<{ country?: Country; label?: string }>;
}

function CountryPicker({ value, onChange, options, disabled, readOnly, name, onFocus, onBlur, iconComponent: Flag }: CountryPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0, width: 280, maxHeight: 250 });
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useId();
  const selected = options.find(option => !option.divider && option.value === value);
  const filtered = options.filter(option => !option.divider && `${option.label} ${option.value ?? ""} ${option.value ? '+' + getCountryCallingCode(option.value) : ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const close = () => { setOpen(false); trigger.current?.focus(); };
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom - 12;
      const above = rect.top - 12;
      const upward = below < 220 && above > below;
      const maxHeight = Math.min(270, Math.max(80, upward ? above : below));
      const width = Math.min(300, window.innerWidth - 24);
      setPosition({ top: upward ? Math.max(8, rect.top - maxHeight - 6) : rect.bottom + 6, left: Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)), width, maxHeight });
    };
    place();
    search.current?.focus();
    const outside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [open]);
  return <div className="relative shrink-0" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); onBlur?.(); } }}>
    <button ref={trigger} type="button" name={name} disabled={disabled || readOnly} onFocus={onFocus} aria-label={`Phone country: ${selected?.label ?? 'International'}`} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => { setQuery(''); setOpen(previous => !previous); }} className="flex h-9 items-center gap-2 border-r border-[#e6ddd4] pr-3 text-[#c9790b]">
      <Flag country={value} label={selected?.label} /><span aria-hidden="true" className="text-xs">⌄</span>
    </button>
    {open && <div ref={panel} id={id} role="group" aria-label="Choose phone country" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }} style={{ position: 'fixed', ...position, zIndex: 100000, display: 'flex', flexDirection: 'column' }} className="rounded-xl border border-[#e7d9c6] bg-white p-2 shadow-xl">
      <input ref={search} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search country or code" aria-label="Search countries" className="mb-2 min-h-9 w-full rounded-lg border border-[#e7d9c6] px-3 text-sm outline-none focus:border-orange-500" />
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {filtered.map(option => <button key={option.value ?? 'international'} type="button" aria-pressed={option.value === value} onClick={() => { onChange(option.value); close(); }} className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-sm hover:bg-orange-50 focus-visible:bg-orange-50 ${option.value === value ? 'bg-orange-100 text-[#a94b08]' : 'text-[#29211c]'}`}><Flag country={option.value} label={option.label} /><span className="flex-1">{option.label}</span><span className="text-xs text-[#786b60]">{option.value ? '+' + getCountryCallingCode(option.value) : ''}</span></button>)}
        {!filtered.length && <p className="p-3 text-sm text-gray-500">No countries found.</p>}
      </div>
    </div>}
  </div>;
}

const BRAND_LOGO =
  "/images/branding/vizha-logo.png";

const REGISTER_LEFT_IMAGE =
  "/images/auth/register-left-image.png";

/* ==========================================================
   TYPES
   ========================================================== */

type RegisterForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type FormField = keyof RegisterForm;

type FieldErrors = Partial<
  Record<FormField, string>
>;

const initialForm: RegisterForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const GOOGLE_DEMO_USER = {
  id: "vizha-google-demo-001",
  name: "Google Demo Customer",
  email: "google.demo@vizhatickets.lk",
  role: "customer" as const,
};

/* ==========================================================
   VALIDATION
   ========================================================== */

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validInternationalPhone(
  value: string
): boolean {
  if (!value.trim()) return false;

  try {
    return isValidPhoneNumber(value);
  } catch {
    return false;
  }
}

/* ==========================================================
   PASSWORD STRENGTH
   ========================================================== */

function getPasswordStrength(password: string) {
  if (!password) {
    return {
      score: 0,
      label: "",
      color: "#e5e7eb",
    };
  }

  let points = 0;

  if (password.length >= 8) points++;
  if (password.length >= 12) points++;

  if (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password)
  ) {
    points++;
  }

  if (/\d/.test(password)) points++;

  if (/[^A-Za-z0-9]/.test(password)) {
    points++;
  }

  if (points <= 2) {
    return {
      score: 1,
      label: "Weak",
      color: "#ef4444",
    };
  }

  if (points === 3) {
    return {
      score: 2,
      label: "Fair",
      color: "#f59e0b",
    };
  }

  if (points === 4) {
    return {
      score: 3,
      label: "Good",
      color: "#2563eb",
    };
  }

  return {
    score: 4,
    label: "Strong",
    color: "#16a34a",
  };
}

/* ==========================================================
   SHARED INPUT STYLES
   ========================================================== */

const fieldClass = `
  vizha-register-input

  block h-[43px] w-full min-w-0

  rounded-[18px]
  border border-[#ded6ce]
  bg-white/90

  pl-11 pr-3

  text-[16px]
  sm:text-[14px]
  text-[#29211c]

  outline-none

  placeholder:text-[#89817a]

  transition-all duration-200

  hover:border-[#e7b17f]

  focus:border-[#ed7b0b]
  focus:bg-white
  focus:ring-[3px]
  focus:ring-[#f9a53b]/15

  disabled:cursor-not-allowed
  disabled:opacity-60
`;

const iconClass = `
  pointer-events-none

  absolute left-3.5 top-1/2
  -translate-y-1/2

  text-[#e9770b]
`;

const labelClass = `
  mb-1 block

  text-[14px]
  font-semibold
  leading-tight

  text-[#211b17]
`;

const errorClass = `
  mt-1

  text-[11px]
  leading-tight
  text-red-600
`;

const passwordToggleClass = `
  absolute right-1.5 top-1/2

  flex h-8 w-8
  -translate-y-1/2

  cursor-pointer
  items-center justify-center

  rounded-full

  text-[#716963]

  transition-colors

  hover:bg-[#fff0df]
  hover:text-[#e87809]

  focus-visible:outline-2
  focus-visible:outline-[#ed7b0b]

  disabled:opacity-60
`;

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
   PREMIUM REGISTRATION ARTWORK
   ========================================================== */

function RegisterArtwork() {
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

  return (
    <div className="vizha-register-artwork">
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs><clipPath id="vizha-register-artwork-clip" clipPathUnits="objectBoundingBox">
          <path d="M0 0 H1 C.78 .24 .83 .40 .85 .58 C.88 .77 .78 .92 .67 1 H0 Z" />
        </clipPath></defs>
      </svg>
      <svg className="vizha-register-artwork-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M100 0 C78 24 83 40 85 58 C88 77 78 92 67 100" fill="none" stroke="#ffbd42" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>


      {/* CINEMATIC BACKGROUND */}

      <div className="vizha-register-artwork-mask">

        <img
          src={REGISTER_LEFT_IMAGE}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="eager"
          decoding="async"
          className="vizha-register-artwork-image"
        />

        {/* TOP DARK GRADIENT */}

        <div
          aria-hidden="true"
          className="vizha-register-artwork-overlay"
        />

      </div>

      {/* HEADLINE */}

      <div className="vizha-register-artwork-heading">

        <h2 className="vizha-register-artwork-title">

          <span className="block">
            Your Journey to
          </span>

          <span className="vizha-register-gold-text block">
            Unforgettable
          </span>

          <span className="vizha-register-gold-text block">
            Moments
          </span>

          <span className="block">
            Begins Here.
          </span>

        </h2>

        <div
          aria-hidden="true"
          className="vizha-register-heading-line"
        />

      </div>

      {/* BOTTOM FEATURES */}

      <div className="vizha-register-artwork-features">

        {features.map(
          ({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="vizha-register-feature"
            >

              <div className="vizha-register-feature-icon">

                <Icon
                  size={20}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

              </div>

              <span className="vizha-register-feature-title">
                {title}
              </span>

              <span className="vizha-register-feature-subtitle">
                {subtitle}
              </span>

            </div>
          )
        )}

      </div>

    </div>
  );
}

/* ==========================================================
   REGISTER MODAL
   ========================================================== */

export default function RegisterModal() {
  const {
    closeModal,
    openLogin,
  } = useAuthModal();

  /* ========================================================
     STATE
     ======================================================== */

  const [form, setForm] =
    useState<RegisterForm>(initialForm);

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirm, setShowConfirm] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [fieldErrors, setFieldErrors] =
    useState<FieldErrors>({});

  const strength =
    getPasswordStrength(form.password);

  /* ========================================================
     UPDATE FORM FIELD
     ======================================================== */

  const update = (
    field: FormField,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setError("");
  };

  /* ========================================================
     PHONE VALIDATION
     ======================================================== */

  const validatePhone = (): boolean => {
    const phone = form.phone.trim();

    if (!phone) {
      setFieldErrors((current) => ({
        ...current,
        phone: "Phone number is required.",
      }));

      return false;
    }

    if (!validInternationalPhone(phone)) {
      setFieldErrors((current) => ({
        ...current,
        phone:
          "Enter a valid number for the selected country.",
      }));

      return false;
    }

    return true;
  };

  /* ========================================================
     VALIDATE REGISTRATION
     ======================================================== */

  const validate = (): boolean => {
    const errors: FieldErrors = {};

    const name = form.name.trim();

    const email =
      form.email.trim().toLowerCase();

    const phone = form.phone.trim();

    if (name.length < 2) {
      errors.name =
        "Please enter your full name.";
    }

    if (!validEmail(email)) {
      errors.email =
        "Enter a valid email address.";
    }

    if (!phone) {
      errors.phone =
        "Phone number is required.";
    } else if (!validInternationalPhone(phone)) {
      errors.phone =
        "Enter a valid number for the selected country.";
    }

    if (form.password.length < 8) {
      errors.password =
        "Use at least 8 characters.";
    } else if (
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      errors.password =
        "Use uppercase, lowercase and a number.";
    }

    if (!form.confirmPassword) {
      errors.confirmPassword =
        "Confirm your password.";
    } else if (
      form.password !== form.confirmPassword
    ) {
      errors.confirmPassword =
        "Passwords do not match.";
    }

    setFieldErrors(errors);

    if (!acceptedTerms) {
      setError(
        "Please accept the terms to continue."
      );
    }

    return (
      Object.keys(errors).length === 0 &&
      acceptedTerms
    );
  };

  /* ========================================================
     CREATE DEMO ACCOUNT
     ======================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    if (!DEMO_MODE) {
      setError("Registration is unavailable outside demo mode.");
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const customer: Customer = {
        id: `vizha-customer-${crypto.randomUUID()}`,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        role: "customer",
      };

      const saved = saveCustomerSession(
        customer,
        "email"
      );

      if (!saved) {
        throw new Error(
          "Unable to save customer session."
        );
      }

      setForm(initialForm);
      setAcceptedTerms(false);
      setFieldErrors({});
      setError("");

      closeModal();

    } catch (sessionError) {
      console.error(
        "VizhaTickets registration error:",
        sessionError
      );

      setError(
        "Unable to create your demo session. Please check browser storage."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================================================
     GOOGLE DEMO REGISTRATION
     ======================================================== */

  const googleDemo = () => {
    if (isSubmitting) return;

    setError("");

    if (!DEMO_MODE) {
      setError("Google demo registration is unavailable outside demo mode.");
      return;
    }

    if (!validatePhone()) return;

    if (!acceptedTerms) {
      setError(
        "Please accept the terms to continue."
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const customer: Customer = {
        ...GOOGLE_DEMO_USER,
        phone: form.phone.trim(),
      };

      const saved = saveCustomerSession(
        customer,
        "google-demo"
      );

      if (!saved) {
        throw new Error(
          "Unable to save Google demo session."
        );
      }

      closeModal();

    } catch (sessionError) {
      console.error(
        "VizhaTickets Google demo error:",
        sessionError
      );

      setError(
        "Unable to start Google demo session."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================================================
     REGISTRATION INTERFACE
     ======================================================== */

  return (
    <div className="vizha-register-modal-grid">

      {/* LEFT — CINEMATIC ARTWORK */}

      <RegisterArtwork />

      {/* RIGHT — REGISTRATION FORM */}

      <div className="vizha-register-modal-panel">

        <div className="vizha-register-form-container">

          {/* BRAND LOGO */}

          <img
            src={BRAND_LOGO}
            alt="VizhaTickets"
            draggable={false}
            className="vizha-register-logo"
          />

          {/* HEADER */}

          <div className="text-center">

            <h2 className="vizha-register-title">
              Create Your Account
            </h2>

            <p className="vizha-register-description">
              Join VizhaTickets and discover amazing events.
            </p>

            <div
              aria-hidden="true"
              className="vizha-register-header-line"
            />

          </div>

          <div className="vizha-register-social-row">
            <button type="button" disabled={isSubmitting || !DEMO_MODE} onClick={googleDemo} className="vizha-register-google flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#ded4cc] bg-white font-semibold transition-all hover:-translate-y-0.5 hover:border-[#e8a967] hover:shadow-md disabled:opacity-60 motion-reduce:transform-none"><GoogleIcon /> Google</button>
            <button type="button" aria-disabled="true" title="Apple registration requires backend configuration" className="flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#ded4cc] bg-white text-[14px] font-semibold text-[#28221e] cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e8a967] hover:shadow-md motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-[#ed7b0b]"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M17.1 12.3c0-2 1.7-3 1.8-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.8-.4 6.9 1.1 9.1.8 1.1 1.7 2.3 2.9 2.2 1.2 0 1.6-.7 3.1-.7 1.4 0 1.8.7 3.1.7 1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.8-1.1-2.8-3.8ZM15 5.9c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.8 1.4-.6.7-1.1 1.7-1 2.8 1 .1 2.1-.5 2.8-1.3Z"/></svg> Apple</button>
          </div>
          <p className="text-center text-[11px] text-[#777]">Apple sign-in coming soon</p>
          <div className="vizha-register-divider"><div className="h-px flex-1 bg-[#e2d6ca]"/><span className="text-[12px] text-[#77706a]">or continue with email</span><div className="h-px flex-1 bg-[#e2d6ca]"/></div>

          {/* REGISTRATION FORM */}

          <form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isSubmitting}
            className="vizha-register-form"
          >

            {/* FULL NAME */}

            <div>

              <label
                htmlFor="modal-register-name"
                className={labelClass}
              >
                Full Name

                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <div className="relative">

                <UserRound
                  size={19}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className={iconClass}
                />

                <input
                  id="modal-register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  disabled={isSubmitting}
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(event) =>
                    update("name", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name
                      ? "modal-register-name-error"
                      : undefined
                  }
                  className={fieldClass}
                />

              </div>

              {fieldErrors.name && (
                <p
                  id="modal-register-name-error"
                  role="alert"
                  className={errorClass}
                >
                  {fieldErrors.name}
                </p>
              )}

            </div>

            {/* EMAIL ADDRESS */}

            <div>

              <label
                htmlFor="modal-register-email"
                className={labelClass}
              >
                Email Address

                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className={iconClass}
                />

                <input
                  id="modal-register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  disabled={isSubmitting}
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(event) =>
                    update("email", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email
                      ? "modal-register-email-error"
                      : undefined
                  }
                  className={fieldClass}
                />

              </div>

              {fieldErrors.email && (
                <p
                  id="modal-register-email-error"
                  role="alert"
                  className={errorClass}
                >
                  {fieldErrors.email}
                </p>
              )}

            </div>

            {/* INTERNATIONAL PHONE NUMBER */}

            <div className="vizha-register-phone-field">

              <label
                htmlFor="modal-register-phone"
                className={labelClass}
              >
                Phone Number

                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <PhoneInput
                id="modal-register-phone"
                name="phone"
                international
                countrySelectComponent={CountryPicker}
                defaultCountry="LK"
                countryCallingCodeEditable={false}
                value={form.phone || undefined}
                onChange={(value) =>
                  update("phone", value ?? "")
                }
                placeholder="Enter your phone number"
                autoComplete="tel"
                required
                disabled={isSubmitting}
                aria-label="Phone number with international country code"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={
                  fieldErrors.phone
                    ? "modal-register-phone-error"
                    : undefined
                }
              />

              {fieldErrors.phone && (
                <p
                  id="modal-register-phone-error"
                  role="alert"
                  className={errorClass}
                >
                  {fieldErrors.phone}
                </p>
              )}

            </div>

            {/* PASSWORD FIELDS */}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

              {/* PASSWORD */}

              <div className="min-w-0">

                <label
                  htmlFor="modal-register-password"
                  className={labelClass}
                >
                  Password

                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute left-3 top-1/2
                      -translate-y-1/2
                      text-[#e9770b]
                    "
                  />

                  <input
                    id="modal-register-password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="new-password"
                    required
                    disabled={isSubmitting}
                    placeholder="Create password"
                    value={form.password}
                    onChange={(event) =>
                      update(
                        "password",
                        event.target.value
                      )
                    }
                    aria-invalid={Boolean(
                      fieldErrors.password
                    )}
                    aria-describedby={
                      fieldErrors.password
                        ? "modal-register-password-error"
                        : undefined
                    }
                    className={`
                      ${fieldClass}
                      vizha-register-password-input
                    `}
                  />

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      setShowPassword(
                        (value) => !value
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    className={passwordToggleClass}
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                {fieldErrors.password && (
                  <p
                    id="modal-register-password-error"
                    role="alert"
                    className={errorClass}
                  >
                    {fieldErrors.password}
                  </p>
                )}

              </div>

              {/* CONFIRM PASSWORD */}

              <div className="min-w-0">

                <label
                  htmlFor="modal-register-confirm"
                  className={labelClass}
                >
                  Confirm Password

                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute left-3 top-1/2
                      -translate-y-1/2
                      text-[#e9770b]
                    "
                  />

                  <input
                    id="modal-register-confirm"
                    name="confirmPassword"
                    type={
                      showConfirm
                        ? "text"
                        : "password"
                    }
                    autoComplete="new-password"
                    required
                    disabled={isSubmitting}
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={(event) =>
                      update(
                        "confirmPassword",
                        event.target.value
                      )
                    }
                    aria-invalid={Boolean(
                      fieldErrors.confirmPassword
                    )}
                    aria-describedby={
                      fieldErrors.confirmPassword
                        ? "modal-register-confirm-error"
                        : undefined
                    }
                    className={`
                      ${fieldClass}
                      vizha-register-password-input
                    `}
                  />

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      setShowConfirm(
                        (value) => !value
                      )
                    }
                    aria-label={
                      showConfirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    aria-pressed={showConfirm}
                    className={passwordToggleClass}
                  >
                    {showConfirm ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                {fieldErrors.confirmPassword && (
                  <p
                    id="modal-register-confirm-error"
                    role="alert"
                    className={errorClass}
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}

              </div>

            </div>

            {/* PASSWORD STRENGTH */}

            {form.password && (
              <div className="flex items-center gap-2">

                <div className="grid w-24 grid-cols-4 gap-1">

                  {[1, 2, 3, 4].map((segment) => (
                    <span
                      key={segment}
                      className="h-1 rounded-full"
                      style={{
                        backgroundColor:
                          segment <= strength.score
                            ? strength.color
                            : "#e9e5df",
                      }}
                    />
                  ))}

                </div>

                <span
                  className="text-[11px] font-semibold"
                  style={{
                    color: strength.color,
                  }}
                >
                  {strength.label}
                </span>

              </div>
            )}

            {/* TERMS AND CONDITIONS */}

            <label className="vizha-register-terms">

              <input
                type="checkbox"
                checked={acceptedTerms}
                required
                disabled={isSubmitting}
                onChange={(event) => {
                  setAcceptedTerms(
                    event.target.checked
                  );

                  setError("");
                }}
                className="
                  mt-0.5
                  h-4 w-4 shrink-0
                  cursor-pointer
                  rounded
                  accent-[#e8790b]
                "
              />

              <span>

                I agree to the{" "}

                <a
                  href="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="vizha-register-policy-link"
                >
                  Terms of Service
                </a>

                {" "}and{" "}

                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="vizha-register-policy-link"
                >
                  Privacy Policy
                </a>.

              </span>

            </label>

            {/* GENERAL ERROR */}

            {error && (
              <div
                role="alert"
                className="
                  flex items-start gap-2

                  rounded-lg
                  border border-red-200
                  bg-red-50

                  px-3 py-2

                  text-[11px]
                  leading-tight
                  text-red-700
                "
              >

                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0"
                />

                {error}

              </div>
            )}

            {/* CREATE ACCOUNT BUTTON */}

            <button
              type="submit"
              disabled={isSubmitting}
              className="
                vizha-register-submit

                group relative

                flex w-full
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

                shadow-[0_7px_20px_rgba(221,67,0,0.22)]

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
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />

                  Creating Account...

                </>
              ) : (
                <>

                  Create Account

                  <ArrowRight
                    size={21}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="
                      transition-transform
                      duration-300
                      group-hover:translate-x-1
                    "
                  />

                </>
              )}

            </button>

          </form>

          {/* SWITCH TO LOGIN */}

          <p className="vizha-register-login-link">

            Already have an account?{" "}

            <button
              type="button"
              onClick={openLogin}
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
              "
            >
              Sign In
            </button>

          </p>

          {/* DEMO NOTICE */}

          <div className="vizha-register-demo-notice">

            <ShieldCheck
              size={12}
              aria-hidden="true"
            />

            {DEMO_MODE ? "Demo registration only — use fictional details" : "Registration is not available yet"}

          </div>

        </div>

      </div>

      {/* =====================================================
          COMPONENT-SCOPED CSS
          ===================================================== */}

      <style>{`

        /* ==================================================
           MAIN REGISTRATION LAYOUT
           ================================================== */

        .vizha-register-modal-grid {
          position: relative;
          display: grid;

          width: 100%;
          min-width: 0;
          min-height: 0;

          grid-template-columns: minmax(0, 1fr);

          background: #fffaf5;
          overflow: hidden;
        }

        /* ==================================================
           LEFT ARTWORK
           ================================================== */

        .vizha-register-artwork {
          position: relative;
          display: none;

          min-width: 0;
          min-height: 0;

          overflow: hidden;

          background: transparent;
          isolation: isolate;
        }

        .vizha-register-artwork-mask {
          position: absolute;
          inset: 0;

          overflow: hidden;

          background: #160703;

          clip-path: shape(
            from 0 0,
            line to 100% 0,
            curve to 85% 58% with 78% 24% / 83% 40%,
            curve to 67% 100% with 88% 77% / 78% 92%,
            line to 0 100%,
            close
          );
        }

        /* FALLBACK FOR OLDER BROWSERS */

        @supports not (
          clip-path: shape(from 0 0, line to 100% 0, close)
        ) {
          .vizha-register-artwork-mask {
            clip-path: polygon(
              0 0,
              100% 0,
              94% 10%,
              89% 20%,
              86% 30%,
              84% 40%,
              84% 50%,
              85% 60%,
              84% 70%,
              80% 80%,
              74% 90%,
              67% 100%,
              0 100%
            );
          }
        }

        .vizha-register-artwork-image {
          position: absolute;

          top: 0;
          left: 0;

          display: block;

          width: 100%;
          height: 100%;

          max-width: none;

          object-fit: cover;
          object-position: center center;

          transform: none;
          transform-origin: left center;

          pointer-events: none;
          user-select: none;
        }

        .vizha-register-artwork-overlay {
          position: absolute;
          inset: 0;

          background:
            linear-gradient(
              180deg,
              rgba(15, 4, 0, 0.65) 0%,
              rgba(15, 4, 0, 0.24) 30%,
              transparent 58%,
              rgba(20, 5, 0, 0.15) 76%,
              rgba(20, 5, 0, 0.92) 100%
            );

          pointer-events: none;
        }

        .vizha-register-artwork-curve {
          position: absolute;
          inset: 0;

          width: 100%;
          height: 100%;

          z-index: 2;

          filter:
            drop-shadow(0 0 4px #ffb52c)
            drop-shadow(0 0 8px #ff8500);

          pointer-events: none;
        }

        /* ==================================================
           ARTWORK HEADLINE
           ================================================== */

        .vizha-register-artwork-heading {
          position: relative;
          z-index: 3;

          width: 78%;

          padding-top: 38px;
          padding-left: 32px;
          padding-right: 12px;
        }

        .vizha-register-artwork-title {
          margin: 0;

          font-family:
            Georgia,
            "Times New Roman",
            serif;

          font-size: clamp(
            24px,
            2.65vw,
            39px
          );

          font-style: italic;
          font-weight: 700;

          line-height: 1.13;
          letter-spacing: -0.035em;

          color: #ffffff;

          text-shadow:
            0 3px 12px rgba(0, 0, 0, 0.65);
        }

        .vizha-register-gold-text {
          color: #ffd36d;

          background: linear-gradient(
            110deg,
            #fff0bd,
            #ffd36d,
            #ffad32
          );

          -webkit-background-clip: text;
          background-clip: text;

          -webkit-text-fill-color: transparent;
        }

        .vizha-register-heading-line {
          width: 78px;
          height: 2px;

          margin-top: 17px;

          background: linear-gradient(
            90deg,
            #ffd56c,
            #ff8a00,
            transparent
          );

          box-shadow:
            0 0 12px rgba(255, 158, 0, 0.5);
        }

        /* ==================================================
           ARTWORK BOTTOM FEATURES
           ================================================== */

        .vizha-register-artwork-features {
          position: absolute;

          left: 4%;
          bottom: 24px;

          z-index: 3;

          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          width: 62%;

          gap: 4px;
        }

        .vizha-register-feature {
          position: relative;

          display: flex;

          flex-direction: column;
          align-items: center;

          min-width: 0;

          text-align: center;
        }

        .vizha-register-feature:not(:last-child)::after {
          content: "";

          position: absolute;

          right: 0;
          top: 15px;

          width: 1px;
          height: 42px;

          background: linear-gradient(
            transparent,
            rgba(255, 190, 70, 0.45),
            transparent
          );
        }

        .vizha-register-feature-icon {
          display: flex;

          align-items: center;
          justify-content: center;

          width: 39px;
          height: 39px;

          margin-bottom: 6px;

          border-radius: 50%;
          border: 1px solid rgba(255, 181, 44, 0.6);

          color: #ffd36d;

          background: rgba(255, 157, 0, 0.1);

          box-shadow:
            0 0 18px rgba(255, 155, 0, 0.15);
        }

        .vizha-register-feature-title {
          font-size: 12px;
          font-weight: 700;
          line-height: 1.2;

          color: #ffffff;
        }

        .vizha-register-feature-subtitle {
          margin-top: 3px;

          font-size: 10px;
          line-height: 1.2;

          color: #fff1d9;
        }

        /* ==================================================
           RIGHT FORM PANEL
           ================================================== */

        .vizha-register-modal-panel {
          position: relative;

          display: flex;

          flex-direction: column;
          justify-content: center;

          min-width: 0;

          padding: 44px 24px 24px;

          background: #fffaf5;
        }

        .vizha-register-form-container {
          width: 100%;
          max-width: 510px;

          margin: 0 auto;
        }

        .vizha-register-logo {
          display: block;

          width: 205px;
          height: auto;
          max-width: 100%;
          max-height: 62px;

          margin: 0 auto 7px;

          object-fit: contain;

          user-select: none;
        }

        .vizha-register-title {
          margin: 0;

          font-size: clamp(
            27px,
            2.8vw,
            37px
          );

          font-weight: 800;
          line-height: 1.12;

          letter-spacing: -0.045em;

          color: #171717;
        }

        .vizha-register-description {
          margin-top: 6px;

          font-size: 13px;
          line-height: 1.5;

          color: #625c55;
        }

        .vizha-register-header-line {
          width: 66px;
          height: 3px;

          margin: 10px auto 0;

          border-radius: 10px;

          background: linear-gradient(
            90deg,
            #ff9e00,
            #e95808
          );
        }

        .vizha-register-form {
          display: flex;
          flex-direction: column;

          gap: 10px;

          margin-top: 13px;
        }

        .vizha-register-password-input {
          padding-left: 36px;
          padding-right: 35px;
        }

        .vizha-register-terms {
          display: flex;

          align-items: flex-start;

          gap: 8px;

          padding: 3px 0;

          cursor: pointer;

          font-size: 12px;
          line-height: 1.5;

          color: #514943;
        }

        .vizha-register-terms a.vizha-register-policy-link {
          position: relative;
          display: inline-block;
          color: #b94c08;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: color 250ms ease;
        }

        .vizha-register-terms a.vizha-register-policy-link::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -2px;
          height: 1.5px;
          border-radius: 2px;
          background: linear-gradient(90deg, #e9a21b, #d94c08);
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 280ms ease;
          pointer-events: none;
        }

        .vizha-register-terms a.vizha-register-policy-link:hover,
        .vizha-register-terms a.vizha-register-policy-link:focus-visible {
          color: #a13b00;
          text-decoration: none;
        }

        .vizha-register-terms a.vizha-register-policy-link:hover::after,
        .vizha-register-terms a.vizha-register-policy-link:focus-visible::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .vizha-register-terms a.vizha-register-policy-link:focus-visible {
          outline: 2px solid #c9790b;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          .vizha-register-terms a.vizha-register-policy-link,
          .vizha-register-terms a.vizha-register-policy-link::after {
            transition: none;
          }
        }

        .vizha-register-submit {
          height: 46px;
          flex-shrink: 0;
        }

        .vizha-register-google {
          height: 43px;
        }

        .vizha-register-divider {
          display: flex;

          align-items: center;

          gap: 12px;

          margin: 10px 0;
        }

        .vizha-register-login-link {
          margin-top: 11px;

          text-align: center;

          font-size: 13px;
          line-height: 1.5;

          color: #514942;
        }

        .vizha-register-demo-notice {
          display: flex;

          align-items: center;
          justify-content: center;

          gap: 6px;

          margin-top: 5px;

          font-size: 10px;

          color: #928273;
        }

        /* ==================================================
           INTERNATIONAL PHONE INPUT
           ================================================== */

        .vizha-register-phone-field .PhoneInput {
          display: flex;

          align-items: center;

          gap: 10px;

          width: 100%;
          height: 43px;
          min-height: 43px;

          padding: 0 13px;

          border: 1px solid #ded6ce;
          border-radius: 13px;

          background: rgba(255, 255, 255, 0.9);

          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .vizha-register-phone-field .PhoneInput:hover {
          border-color: #e7b17f;
        }

        .vizha-register-phone-field
          .PhoneInput:focus-within {

          border-color: #ed7b0b;

          background: #ffffff;

          box-shadow:
            0 0 0 3px rgba(249, 165, 59, 0.15);
        }

        .vizha-register-phone-field
          .PhoneInputCountry {

          display: flex;

          align-items: center;

          gap: 8px;

          flex-shrink: 0;

          margin-right: 2px;
          padding-right: 10px;

          border-right: 1px solid #e6ddd4;
        }

        .vizha-register-phone-field
          .PhoneInputCountryIcon {

          width: 26px;
          height: 18px;

          box-shadow: none;
        }

        .vizha-register-phone-field
          .PhoneInputCountryIconImg {

          width: 100%;
          height: 100%;

          object-fit: cover;
        }

        .vizha-register-phone-field
          .PhoneInputCountrySelect {

          cursor: pointer;
        }

        .vizha-register-phone-field
          .PhoneInputCountrySelectArrow {

          width: 7px;
          height: 7px;

          color: #c9790b;

          opacity: 1;
        }

        .vizha-register-phone-field
          .PhoneInputInput {

          min-width: 0;

          width: 100%;
          height: 39px;

          padding: 0;

          border: 0;
          outline: none;

          background: transparent;

          color: #29211c;

          font-size: 16px;
          line-height: 1.4;
        }

        .vizha-register-phone-field
          .PhoneInputInput:focus {

          outline: none;
          box-shadow: none;
        }

        .vizha-register-phone-field
          .PhoneInputInput::placeholder {

          color: #89817a;
        }

        .vizha-register-phone-field
          .PhoneInput--disabled {

          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ==================================================
           TABLET
           ================================================== */

        @media (min-width: 640px) {

          .vizha-register-modal-panel {
            padding-left: 36px;
            padding-right: 36px;
          }

          .vizha-register-phone-field
            .PhoneInputInput {

            font-size: 13px;
          }

          .vizha-register-password-input {
            font-size: 12px;
          }
        }

        /* ==================================================
           DESKTOP
           ================================================== */

        @media (min-width: 1024px) {

          .vizha-register-modal-grid {
            grid-template-columns:
              minmax(0, 46%)
              minmax(0, 54%);

            align-items: stretch;
          }

          .vizha-register-artwork {
            display: block;
          }

          .vizha-register-modal-panel {
            padding: 18px 34px 17px 12px;
          }

          .vizha-register-form-container {
            max-width: 510px;
          }
        }

        /* ==================================================
           LARGE DESKTOP
           ================================================== */

        @media (min-width: 1280px) {

          .vizha-register-artwork-heading {
            padding-left: 36px;
            padding-top: 40px;
          }

          .vizha-register-modal-panel {
            padding-left: 18px;
            padding-right: 40px;
          }
        }

        /* ==================================================
           COMPACT DESKTOP HEIGHT
           ================================================== */

        @media (min-width: 1024px)
          and (max-height: 780px) {

          .vizha-register-modal-panel {
            padding-top: 13px;
            padding-bottom: 13px;
          }

          .vizha-register-logo {
            max-height: 53px;
            width: 185px;

            margin-bottom: 5px;
          }

          .vizha-register-title {
            font-size: 30px;
          }

          .vizha-register-header-line {
            margin-top: 8px;
          }

          .vizha-register-form {
            margin-top: 10px;
            gap: 8px;
          }

          .vizha-register-input {
            height: 39px;
          }

          .vizha-register-phone-field .PhoneInput {
            height: 39px;
            min-height: 39px;
          }

          .vizha-register-phone-field
            .PhoneInputInput {

            height: 35px;
          }

          .vizha-register-submit {
            height: 43px;
          }

          .vizha-register-google {
            height: 40px;
          }

          .vizha-register-divider {
            margin-top: 8px;
            margin-bottom: 8px;
          }

          .vizha-register-login-link {
            margin-top: 8px;
          }

          .vizha-register-artwork-heading {
            padding-top: 32px;
          }

          .vizha-register-artwork-features {
            bottom: 20px;
          }
        }

        /* ==================================================
           EXTRA COMPACT DESKTOP
           ================================================== */

        @media (min-width: 1024px)
          and (max-height: 650px) {

          .vizha-register-modal-panel {
            padding-top: 10px;
            padding-bottom: 10px;
          }

          .vizha-register-logo {
            max-height: 45px;
            width: 165px;
          }

          .vizha-register-title {
            font-size: 27px;
          }

          .vizha-register-description {
            margin-top: 4px;
            font-size: 12px;
          }

          .vizha-register-form {
            margin-top: 8px;
            gap: 6px;
          }

          .vizha-register-input {
            height: 36px;
          }

          .vizha-register-phone-field .PhoneInput {
            height: 36px;
            min-height: 36px;
          }

          .vizha-register-phone-field
            .PhoneInputInput {

            height: 32px;
          }

          .vizha-register-submit {
            height: 40px;
          }

          .vizha-register-google {
            height: 38px;
          }

          .vizha-register-divider {
            margin-top: 6px;
            margin-bottom: 6px;
          }

          .vizha-register-artwork-heading {
            padding-top: 24px;
          }

          .vizha-register-artwork-title {
            font-size: 29px;
          }

          .vizha-register-artwork-features {
            bottom: 15px;
          }

          .vizha-register-feature-icon {
            width: 34px;
            height: 34px;
          }
        }

        /* ==================================================
           MOBILE
           ================================================== */

        @media (max-width: 639px) {

          .vizha-register-modal-panel {
            padding: 44px 20px 24px;
          }

          .vizha-register-logo {
            width: 180px;
            max-height: 55px;
          }

          .vizha-register-title {
            font-size: 27px;
          }

          .vizha-register-description {
            font-size: 12px;
          }

          .vizha-register-form {
            gap: 11px;
          }

          .vizha-register-input {
            height: 44px;
          }

          .vizha-register-phone-field .PhoneInput {
            height: 44px;
            min-height: 44px;
          }

          .vizha-register-submit {
            height: 46px;
          }

          .vizha-register-google {
            height: 44px;
          }
        }

        /* Final reference refinements */
        .vizha-register-modal-grid,
        .vizha-register-modal-panel { background: #fcfaf7; }
        .vizha-register-input, .vizha-register-phone-field .PhoneInput {
          border-radius: 18px; border-color: #dedbd7; background: #fff;
        }
        .vizha-register-description { font-size: 15px; color: #292929; }
        .vizha-register-terms, .vizha-register-login-link { font-size: 14px; }
        .vizha-register-submit { font-size: 17px; }
        .vizha-register-google { font-size: 14px; }
        .vizha-register-artwork-heading { width: 86%; }
        .vizha-register-artwork-features { left: 6%; width: 66%; }
        .vizha-register-feature:not(:last-child)::after { display: none; }
        .vizha-register-feature-subtitle { font-size: 12px; }
        .vizha-register-feature-title { font-size: 14px; }
        @media (min-width: 1024px) {
          .vizha-register-modal-grid { grid-template-columns: minmax(0,48%) minmax(0,52%); }
          .vizha-register-modal-panel { padding: 20px 38px 20px 0; }
          .vizha-register-artwork-heading { padding: 46px 12px 0 44px; }
          .vizha-register-artwork-title { font-size: clamp(29px, 3vw, 40px); }
          .vizha-register-artwork-features { bottom: 32px; }
          .vizha-register-logo { width: 210px; max-height: 64px; }
          .vizha-register-password-input { font-size: 13px; }
          .vizha-register-submit { height: 50px; }
          .vizha-register-google { height: 46px; }
        }
        @media (min-width: 1024px) and (max-height: 780px) {
          .vizha-register-modal-panel { padding-top: 14px; padding-bottom: 14px; }
          .vizha-register-logo { max-height: 52px; }
          .vizha-register-submit { height: 44px; }
          .vizha-register-google { height: 42px; }
        }
        @media (max-width: 639px) {
          .vizha-register-description { font-size: 14px; }
          .vizha-register-password-input { font-size: 16px; }
        }

        /* Crop the white area baked into the source image.
           The panel owns the single visible golden curve. */
        .vizha-register-artwork-mask {
          clip-path: url(#vizha-register-artwork-clip);
          background: #160703;
        }
        .vizha-register-artwork-image {
          width: 250%;
          height: 100%;
          object-fit: cover;
          object-position: left center;
        }
        .vizha-register-artwork-overlay {
          background: linear-gradient(180deg, rgba(15,4,0,.65), transparent 52%, rgba(15,4,0,.88));
        }
        .vizha-register-artwork-features { left: 3%; width: 62%; bottom: 48px; }
        .vizha-register-feature { transition: transform 250ms ease; }
        .vizha-register-feature-icon { transition: background 250ms, box-shadow 250ms, border-color 250ms; }
        .vizha-register-feature:hover { transform: translateY(-5px); }
        .vizha-register-feature:hover .vizha-register-feature-icon { background: #a65c16; border-color: #ffdc86; box-shadow: 0 0 18px #ffad3280; }
        .vizha-register-feature-title, .vizha-register-feature-subtitle { color: white; text-shadow: 0 1px 4px black, 0 1px 8px black; font-size: 11px; }
        .vizha-register-social-row { display: flex; gap: 8px; margin-top: 10px; }
        .vizha-register-social-row button { height: 40px; font-size: 14px; }
        .vizha-register-divider { margin: 7px 0; }
        .vizha-register-form { margin-top: 0; }
        @media (min-width: 1024px) {
          .vizha-register-modal-grid { grid-template-columns: minmax(0,43%) minmax(0,57%); }
          .vizha-register-modal-panel { padding: 16px 24px; }
          .vizha-register-artwork-heading { padding: 42px 8px 0 22px; width: 82%; }
          .vizha-register-artwork-title { font-size: 27px; }
          .vizha-register-logo { width: 155px; max-height: 48px; }
          .vizha-register-title { font-size: 26px; }
          .vizha-register-description { font-size: 13px; }
          .vizha-register-artwork-features { bottom: 48px; }
        }
        @media (prefers-reduced-motion: reduce) { .vizha-register-feature, .vizha-register-feature-icon { transition: none; } .vizha-register-feature:hover { transform: none; } }
      `}</style>

    </div>
  );
}