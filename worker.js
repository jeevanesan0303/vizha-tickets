
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Automatic customer country detection
    if (url.pathname === "/api/location") {
      if (request.method !== "GET") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: {
            Allow: "GET",
            "Cache-Control": "no-store",
          },
        });
      }

      const detectedCountry =
        request.cf?.country?.toUpperCase() || "";

      const countryCode =
        /^[A-Z]{2}$/.test(detectedCountry) &&
        !["XX", "T1"].includes(detectedCountry)
          ? detectedCountry
          : null;

      return Response.json(
        {
          success: Boolean(countryCode),
          countryCode,
        },
        {
          headers: {
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    // Serve the existing React website
    return env.ASSETS.fetch(request);
  },
};
