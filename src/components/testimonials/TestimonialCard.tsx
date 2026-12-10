
import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/types";

interface TestimonialCardProps {
  testimonial: Testimonial;
}

/* ==========================================================
   VIZHATICKETS — TESTIMONIAL CARD
   ========================================================== */

export default function TestimonialCard({
  testimonial,
}: TestimonialCardProps) {
  const initials =
    testimonial.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  const rating = Math.min(
    5,
    Math.max(0, Number(testimonial.rating) || 0)
  );

  return (
    <article
      className="
        relative
        flex
        h-full
        w-full
        min-w-0
        flex-col
        rounded-[18px]
        border
        border-[#F1E5D7]
        bg-white/95
        p-5

        shadow-[0_4px_14px_rgba(125,76,24,0.06)]

        transition-shadow
        duration-300

        sm:rounded-2xl
        sm:p-5

        lg:hover:shadow-[0_8px_22px_rgba(125,76,24,0.10)]

        motion-reduce:transition-none
      "
    >
      {/* ================================================
          DECORATIVE QUOTE
          ================================================ */}

      <Quote
        size={30}
        strokeWidth={0}
        fill="currentColor"
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          right-4
          top-4
          rotate-180
          text-[#F9D9B8]

          sm:h-8
          sm:w-8
        "
      />

      {/* ================================================
          CUSTOMER INFORMATION
          ================================================ */}

      <div
        className="
          relative
          flex
          min-w-0
          items-center
          gap-3
          pr-7

          sm:gap-3.5
        "
      >
        {/* CUSTOMER AVATAR */}

        <div
          aria-hidden="true"
          className="
            flex
            h-13
            w-13
            shrink-0
            items-center
            justify-center
            rounded-full

            border
            border-[#F0E3D3]

            bg-linear-to-br
            from-[#FFF0DB]
            to-[#E8C89D]

            text-[16px]
            font-bold
            text-[#A85F08]

            sm:h-14
            sm:w-14
          "
        >
          {initials}
        </div>

        {/* CUSTOMER NAME AND RATING */}

        <div className="min-w-0 flex-1">
          <h3
            className="
              wrap-break-word
              text-[17px]
              font-bold
              leading-[1.4]
              text-[#171717]

              sm:text-lg
            "
          >
            {testimonial.name}
          </h3>

          {/* STAR RATING */}

          <div
            role="img"
            aria-label={`${rating} out of 5 stars`}
            className="
              mt-1.5
              flex
              flex-wrap
              items-center
              gap-0.5
            "
          >
            {Array.from({ length: 5 }).map(
              (_, index) => {
                const active = index < rating;

                return (
                  <Star
                    key={index}
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    fill={
                      active
                        ? "#F39200"
                        : "transparent"
                    }
                    stroke={
                      active
                        ? "#F39200"
                        : "#D8C8B5"
                    }
                    className="
                      shrink-0

                      sm:h-4.25
                      sm:w-4.25
                    "
                  />
                );
              }
            )}
          </div>
        </div>
      </div>

      {/* ================================================
          CUSTOMER REVIEW

          Unicode quotation marks prevent the
          original character encoding issue.
          ================================================ */}

      <blockquote
        className="
          relative
          mt-5
          min-w-0
          wrap-break-word

          text-[16px]
          leading-[1.7]
          text-[#414655]

          sm:mt-4
          sm:text-[15px]
          sm:leading-[1.65]

          lg:leading-[1.55]
        "
      >
        <p>
          {"\u201C"}
          {testimonial.comment}
          {"\u201D"}
        </p>
      </blockquote>
    </article>
  );
}
