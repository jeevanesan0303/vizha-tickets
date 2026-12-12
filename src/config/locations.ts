
export const locations = [
  {
    id: "worldwide",
    name: "Worldwide",
    country: "All Countries",
    countryCode: null,
  },
  {
    id: "sri-lanka",
    name: "Sri Lanka",
    country: "Sri Lanka",
    countryCode: "LK",
  },
  {
    id: "india",
    name: "India",
    country: "India",
    countryCode: "IN",
  },
  {
    id: "united-kingdom",
    name: "United Kingdom",
    country: "United Kingdom",
    countryCode: "GB",
  },
  {
    id: "switzerland",
    name: "Switzerland",
    country: "Switzerland",
    countryCode: "CH",
  },
  {
    id: "australia",
    name: "Australia",
    country: "Australia",
    countryCode: "AU",
  },
  {
    id: "canada",
    name: "Canada",
    country: "Canada",
    countryCode: "CA",
  },
  {
    id: "united-states",
    name: "United States",
    country: "United States",
    countryCode: "US",
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    countryCode: "SG",
  },
  {
    id: "uae",
    name: "United Arab Emirates",
    country: "United Arab Emirates",
    countryCode: "AE",
  },
];

/* ==========================================================
   RESOLVE COUNTRY FROM CLOUDFLARE COUNTRY CODE
   ========================================================== */

export function getLocationByCountryCode(
  countryCode: string | null | undefined
): string {
  const normalized = countryCode
    ?.trim()
    .toUpperCase();

  if (!normalized) {
    return "Worldwide";
  }

  const matchedLocation = locations.find(
    (location) =>
      location.countryCode === normalized
  );

  return matchedLocation?.name ?? "Worldwide";
}
