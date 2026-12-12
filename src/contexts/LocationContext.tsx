
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getLocationByCountryCode } from "@/config/locations";

/* ==========================================================
   VIZHATICKETS — GLOBAL LOCATION CONTEXT

   - Automatic Cloudflare country detection
   - Manual location selection
   - Persistent customer preferences
   - Worldwide fallback
   - Cross-tab synchronization
   - Country and city event filtering
   ========================================================== */

const LOCATION_STORAGE_KEY = "vizha_selected_location";

const LOCATION_PREFERENCE_KEY =
  "vizha_location_preference_v2";

export const DEFAULT_LOCATION = "Worldwide";

/* ==========================================================
   TYPES
   ========================================================== */

export interface SelectedLocation {
  label: string;
  country: string | null;
  city: string | null;
  type: "worldwide" | "country" | "city";
}

interface LocationContextValue {
  location: string;
  selectedLocation: SelectedLocation;

  isDetectingLocation: boolean;

  setLocation: (location: string) => void;
  resetLocation: () => void;

  matchesLocation: (
    eventLocation: string,
    eventVenue?: string
  ) => boolean;
}

interface LocationPreference {
  location: string;
  source: "manual";
}

/* ==========================================================
   PARSE LOCATION
   ========================================================== */

export function parseSelectedLocation(
  value: string
): SelectedLocation {
  const label = value.trim() || DEFAULT_LOCATION;

  if (label.toLowerCase() === "worldwide") {
    return {
      label: DEFAULT_LOCATION,
      country: null,
      city: null,
      type: "worldwide",
    };
  }

  const commaIndex = label.indexOf(",");

  if (commaIndex !== -1) {
    const city = label.slice(0, commaIndex).trim();

    const country = label
      .slice(commaIndex + 1)
      .trim();

    if (city && country) {
      return {
        label,
        city,
        country,
        type: "city",
      };
    }
  }

  return {
    label,
    country: label,
    city: null,
    type: "country",
  };
}

/* ==========================================================
   READ SAVED MANUAL PREFERENCE
   ========================================================== */

function getSavedPreference(): LocationPreference | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(
      LOCATION_PREFERENCE_KEY
    );

    if (raw) {
      const preference = JSON.parse(raw);

      if (
        preference?.source === "manual" &&
        typeof preference.location === "string" &&
        preference.location.trim()
      ) {
        return {
          location: preference.location.trim(),
          source: "manual",
        };
      }
    }

    // Preserve previously selected countries.
    // Old Worldwide values are treated as the default
    // so existing customers can receive auto detection.

    const legacy = window.localStorage
      .getItem(LOCATION_STORAGE_KEY)
      ?.trim();

    if (
      legacy &&
      legacy.toLowerCase() !== "worldwide"
    ) {
      return {
        location: legacy,
        source: "manual",
      };
    }

    return null;
  } catch {
    return null;
  }
}

/* ==========================================================
   SAVE MANUAL PREFERENCE
   ========================================================== */

function savePreference(location: string): void {
  try {
    const preference: LocationPreference = {
      location,
      source: "manual",
    };

    window.localStorage.setItem(
      LOCATION_PREFERENCE_KEY,
      JSON.stringify(preference)
    );

    window.localStorage.setItem(
      LOCATION_STORAGE_KEY,
      location
    );
  } catch {
    // Selection still works without browser storage.
  }
}

/* ==========================================================
   AUTOMATIC COUNTRY DETECTION
   ========================================================== */

async function detectCustomerLocation(
  signal: AbortSignal
): Promise<string> {
  const response = await fetch("/api/location", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    return DEFAULT_LOCATION;
  }

  const contentType =
    response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return DEFAULT_LOCATION;
  }

  const data = await response.json();

  if (
    data?.success !== true ||
    typeof data.countryCode !== "string"
  ) {
    return DEFAULT_LOCATION;
  }

  return getLocationByCountryCode(data.countryCode);
}

/* ==========================================================
   EVENT LOCATION MATCHING
   ========================================================== */

function normalizeLocation(value: string): string {
  return value
    .toLocaleLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function eventMatchesLocation(
  eventLocation: string,
  selectedLocation: string,
  eventVenue = ""
): boolean {
  const selected = parseSelectedLocation(
    selectedLocation
  );

  if (selected.type === "worldwide") {
    return true;
  }

  const normalizedEvent = normalizeLocation(
    eventLocation
  );

  if (!normalizedEvent) {
    return false;
  }

  const parts = normalizedEvent
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const country = normalizeLocation(
    selected.country ?? ""
  );

  if (selected.type === "country") {
    return (
      parts.includes(country) ||
      normalizedEvent === country
    );
  }

  const city = normalizeLocation(
    selected.city ?? ""
  );

  if (!parts.includes(country)) {
    return false;
  }

  if (parts.includes(city)) {
    return true;
  }

  const normalizedVenue = normalizeLocation(
    eventVenue
  );

  return (
    normalizedVenue === city ||
    normalizedVenue.includes(`, ${city}`)
  );
}

/* ==========================================================
   CONTEXT
   ========================================================== */

const LocationContext =
  createContext<LocationContextValue | null>(null);

/* ==========================================================
   PROVIDER
   ========================================================== */

export function LocationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [initialPreference] = useState(
    getSavedPreference
  );

  const [location, setLocationState] =
    useState<string>(
      initialPreference?.location ??
        DEFAULT_LOCATION
    );

  const [
    isDetectingLocation,
    setIsDetectingLocation,
  ] = useState(!initialPreference);

  const manualSelectionRef = useRef(
    Boolean(initialPreference)
  );

  const detectionRef =
    useRef<AbortController | null>(null);

  /* ========================================================
     AUTOMATIC DETECTION ON WEBSITE OPEN
     ======================================================== */

  useEffect(() => {
    if (manualSelectionRef.current) {
      setIsDetectingLocation(false);
      return;
    }

    const controller = new AbortController();

    detectionRef.current = controller;

    let active = true;

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 5000);

    setIsDetectingLocation(true);

    const detect = async () => {
      try {
        const detectedLocation =
          await detectCustomerLocation(
            controller.signal
          );

        if (
          active &&
          !controller.signal.aborted &&
          !manualSelectionRef.current
        ) {
          setLocationState(detectedLocation);
        }
      } catch {
        if (
          active &&
          !manualSelectionRef.current
        ) {
          setLocationState(DEFAULT_LOCATION);
        }
      } finally {
        window.clearTimeout(timeout);

        if (active) {
          setIsDetectingLocation(false);
        }

        if (
          detectionRef.current === controller
        ) {
          detectionRef.current = null;
        }
      }
    };

    void detect();

    return () => {
      active = false;

      window.clearTimeout(timeout);
      controller.abort();

      if (
        detectionRef.current === controller
      ) {
        detectionRef.current = null;
      }
    };
  }, []);

  /* ========================================================
     MANUAL LOCATION SELECTION
     ======================================================== */

  const setLocation = useCallback(
    (nextLocation: string) => {
      const normalized =
        nextLocation.trim() || DEFAULT_LOCATION;

      // Manual selection always takes priority.

      manualSelectionRef.current = true;

      detectionRef.current?.abort();

      setIsDetectingLocation(false);
      setLocationState(normalized);

      savePreference(normalized);
    },
    []
  );

  /* ========================================================
     RESET TO WORLDWIDE
     ======================================================== */

  const resetLocation = useCallback(() => {
    setLocation(DEFAULT_LOCATION);
  }, [setLocation]);

  /* ========================================================
     KEEP BROWSER TABS IN SYNC
     ======================================================== */

  useEffect(() => {
    const handleStorage = (
      event: StorageEvent
    ) => {
      if (
        event.key !== LOCATION_PREFERENCE_KEY &&
        event.key !== LOCATION_STORAGE_KEY &&
        event.key !== null
      ) {
        return;
      }

      const preference = getSavedPreference();

      if (preference) {
        manualSelectionRef.current = true;

        detectionRef.current?.abort();

        setLocationState(preference.location);
        setIsDetectingLocation(false);
      } else {
        manualSelectionRef.current = false;

        detectionRef.current?.abort();

        setLocationState(DEFAULT_LOCATION);
        setIsDetectingLocation(false);
      }
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  /* ========================================================
     DERIVED LOCATION DATA
     ======================================================== */

  const selectedLocation = useMemo(
    () => parseSelectedLocation(location),
    [location]
  );

  /* ========================================================
     MATCH EVENTS
     ======================================================== */

  const matchesLocation = useCallback(
    (
      eventLocation: string,
      eventVenue = ""
    ) =>
      eventMatchesLocation(
        eventLocation,
        location,
        eventVenue
      ),
    [location]
  );

  /* ========================================================
     CONTEXT VALUE
     ======================================================== */

  const contextValue = useMemo(
    () => ({
      location,
      selectedLocation,
      isDetectingLocation,
      setLocation,
      resetLocation,
      matchesLocation,
    }),
    [
      location,
      selectedLocation,
      isDetectingLocation,
      setLocation,
      resetLocation,
      matchesLocation,
    ]
  );

  return (
    <LocationContext.Provider
      value={contextValue}
    >
      {children}
    </LocationContext.Provider>
  );
}

/* ==========================================================
   LOCATION HOOK
   ========================================================== */

export function useLocationSelection() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error(
      "useLocationSelection must be used inside LocationProvider."
    );
  }

  return context;
}
