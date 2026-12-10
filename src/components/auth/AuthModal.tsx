import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { useAuthModal } from "../../contexts/AuthModalContext";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

/* ==========================================================
   VIZHATICKETS — PREMIUM AUTHENTICATION MODAL

   - Cinematic login and registration experience
   - Premium two-column desktop layout
   - Responsive viewport height
   - Golden border and ambient glow
   - Smooth entrance and exit animations
   - Keyboard accessibility
   - Focus trapping and restoration
   - Background scroll locking
   - Existing authentication integration
   ========================================================== */

export default function AuthModal() {
  const {
    isOpen,
    view,
    closeModal,
  } = useAuthModal();

  const dialogRef =
    useRef<HTMLDivElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  const isLogin = view === "login";

  /* ========================================================
     ACCESSIBILITY & SCROLL MANAGEMENT
     ======================================================== */

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusTimer =
      window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus({
          preventScroll: true,
        });
      });

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      /* CLOSE WITH ESCAPE */

      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      /* KEYBOARD FOCUS TRAPPING */

      if (
        event.key !== "Tab" ||
        !dialogRef.current
      ) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          element.getAttribute("tabindex") !== "-1"
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      const activeElement =
        document.activeElement;

      /* RESTORE FOCUS IF IT MOVES OUTSIDE */

      if (
        !dialogRef.current.contains(activeElement)
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          last.focus();
        } else {
          first.focus();
        }

        return;
      }

      /* SHIFT + TAB */

      if (
        event.shiftKey &&
        activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      }

      /* NORMAL TAB */

      else if (
        !event.shiftKey &&
        activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    /* CLEANUP */

    return () => {
      window.cancelAnimationFrame(
        focusTimer
      );

      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previousFocusRef.current?.isConnected
      ) {
        previousFocusRef.current.focus({
          preventScroll: true,
        });
      }
    };
  }, [isOpen, closeModal]);

  /* ========================================================
     SERVER-SIDE SAFETY
     ======================================================== */

  if (typeof document === "undefined") {
    return null;
  }

  /* ========================================================
     AUTHENTICATION POPUP
     ======================================================== */

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="
            fixed inset-0 z-9999

            flex items-center justify-center

            overflow-hidden

            p-3
            sm:p-4
            lg:p-5
          "
        >

          {/* =================================================
              CINEMATIC BACKDROP
              ================================================= */}

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.25,
            }}
            onClick={closeModal}
            aria-hidden="true"
            className="
              absolute inset-0

              bg-[#130b08]/65

              backdrop-blur-[6px]
            "
          />

          {/* =================================================
              PREMIUM MODAL CONTAINER

              Login: 1080px
              Register: 1080px

              Natural content height.
              Responsive viewport limits.
              ================================================= */}

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              isLogin
                ? "Sign in to VizhaTickets"
                : "Create your VizhaTickets account"
            }
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.98,
            }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 27,
              mass: 0.85,
            }}
            className="
              vizha-auth-modal

              relative z-10

              flex w-full min-w-0
              flex-col

              max-w-270

              max-h-[calc(100dvh-24px)]
              sm:max-h-[calc(100dvh-32px)]
              lg:max-h-[calc(100dvh-40px)]

              overflow-hidden

              rounded-[22px]
              sm:rounded-[28px]

              border border-[#efc27e]

              bg-white

              shadow-[0_30px_100px_rgba(20,8,0,0.45),0_0_35px_rgba(255,153,0,0.12)]
            "
          >

            {/* ===============================================
                PREMIUM CLOSE BUTTON
                =============================================== */}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeModal}
              aria-label="Close authentication popup"
              className="
                absolute right-3 top-3 z-50

                sm:right-4 sm:top-4

                flex h-9 w-9

                sm:h-10 sm:w-10

                shrink-0

                cursor-pointer

                items-center justify-center

                rounded-full

                border border-[#eadfd5]

                bg-white/95

                text-[#29211c]

                shadow-[0_3px_12px_rgba(0,0,0,0.08)]

                transition-all duration-300

                hover:rotate-90
                hover:border-[#efb36a]
                hover:bg-[#fff1df]
                hover:text-[#d65c0b]

                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#ef8a0b]

                motion-reduce:transform-none
              "
            >
              <X
                size={21}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </button>

            {/* ===============================================
                AUTHENTICATION CONTENT

                Natural content height on desktop.

                Scrolling only when the available
                viewport cannot contain the form.

                No fixed height or forced scrolling.
                =============================================== */}

            <div
              className="
                vizha-auth-content

                relative

                min-h-0
                min-w-0

                w-full flex-1

                overflow-x-hidden
                overflow-y-auto

                overscroll-contain
              "
            >

              {/* =============================================
                  LOGIN / REGISTER TRANSITION
                  ============================================= */}

              <AnimatePresence
                mode="wait"
                initial={false}
              >

                <motion.div
                  key={view}
                  initial={{
                    opacity: 0,
                    y: 4,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -4,
                  }}
                  transition={{
                    duration: 0.16,
                    ease: "easeOut",
                  }}
                  className="
                    relative

                    block

                    w-full min-w-0
                  "
                >

                  {/* LOGIN FORM */}

                  {isLogin ? (
                    <LoginModal />
                  ) : (
                    <RegisterModal />
                  )}

                </motion.div>

              </AnimatePresence>

            </div>

          </motion.div>

          {/* =================================================
              COMPONENT-SCOPED STYLING
              ================================================= */}

          <style>{`
            /* ===============================================
               AUTHENTICATION MODAL
               =============================================== */

            .vizha-auth-modal {
              box-sizing: border-box;
              isolation: isolate;
            }

            .vizha-auth-content {
              box-sizing: border-box;

              scrollbar-width: none;
              -ms-overflow-style: none;
            }

            .vizha-auth-content::-webkit-scrollbar {
              display: none;
              width: 0;
              height: 0;
            }

            /* ===============================================
               DESKTOP
               =============================================== */

            @media (min-width: 1024px) {
              .vizha-auth-modal {
                width: 100%;
                max-width: 1080px;
              }
            }

            /* ===============================================
               TABLET
               =============================================== */

            @media (min-width: 640px)
              and (max-width: 1023px) {

              .vizha-auth-modal {
                max-width: 680px;
              }
            }

            /* ===============================================
               MOBILE
               =============================================== */

            @media (max-width: 639px) {
              .vizha-auth-modal {
                width: 100%;
                max-width: 480px;
                border-radius: 22px;
              }

              .vizha-auth-content {
                -webkit-overflow-scrolling: touch;
              }
            }

            /* ===============================================
               REDUCED MOTION
               =============================================== */

            @media (prefers-reduced-motion: reduce) {
              .vizha-auth-content {
                scroll-behavior: auto;
              }
            }
          `}</style>

        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}