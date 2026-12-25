import { describe, it, expect, vi, afterEach } from "vitest";
import { getDrivingRoute, BANGLADESH_TRANSIT_HUBS } from "@/services/routingService";
import { fetchFarmNdvi } from "@/services/satelliteNdviService";
import { BANGLADESH_AGRI_DISTRICTS, getAllDistrictPolygons } from "@/services/geoBoundariesService";
import { getLiveCommodityQuotes, getCommodityQuoteByCrop } from "@/services/commodityPriceFeedService";

describe("Open Free Web APIs & Services Suite", () => {
  describe("OSRM Logistics Routing Service", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("returns route summary with distance, ETA and Leaflet coordinates", async () => {
      const origin = { lat: 24.8465, lng: 89.3777 }; // Bogra
      const destination = BANGLADESH_TRANSIT_HUBS.DHAKA_CENTRAL_WAREHOUSE;

      // Hermetic: a recorded-shape OSRM response, so the suite never depends on a public server.
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            code: "Ok",
            routes: [
              {
                distance: 197400,
                duration: 15960,
                geometry: { type: "LineString", coordinates: [[origin.lng, origin.lat], [90.1, 24.3], [destination.lng, destination.lat]] },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

      const route = await getDrivingRoute(origin, destination);

      expect(fetchSpy).toHaveBeenCalledOnce();
      expect(String(fetchSpy.mock.calls[0][0])).toContain("router.project-osrm.org/route/v1/driving/");
      expect(route.source).toBe("OSRM_API");
      expect(route.distanceKm).toBe(197.4);
      expect(route.durationMinutes).toBe(266);
      expect(route.waypoints.length).toBe(3);
    });

    it("falls back gracefully when network fails", async () => {
      const origin = { lat: 24.8465, lng: 89.3777 };
      const destination = { lat: 23.7594, lng: 90.3923 };

      vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network Down"));

      const route = await getDrivingRoute(origin, destination);
      expect(route.source).toBe("HAVERSINE_FALLBACK");
      expect(route.distanceKm).toBeGreaterThan(0);
    });

    it("passes a timeout signal so a hanging server cannot stall the UI", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"));

      const route = await getDrivingRoute({ lat: 24.8465, lng: 89.3777 }, { lat: 23.7594, lng: 90.3923 });

      const init = fetchSpy.mock.calls[0][1] as RequestInit;
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(route.source).toBe("HAVERSINE_FALLBACK");
    });
  });

  describe("Satellite NDVI & Earth Observation Telemetry", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("derives NDVI score, vigor, and soil deficit from coordinates", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            current: {
              temperature_2m: 27.4,
              relative_humidity_2m: 72,
              soil_moisture_0_to_1cm: 0.31,
              direct_normal_irradiance: 520,
              et0_fao_evapotranspiration: 3.9,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

      const telemetry = await fetchFarmNdvi(24.8465, 89.3777);

      expect(fetchSpy).toHaveBeenCalledOnce();
      expect((fetchSpy.mock.calls[0][1] as RequestInit).signal).toBeInstanceOf(AbortSignal);

      expect(telemetry.ndviScore).toBeGreaterThanOrEqual(0.35);
      expect(telemetry.ndviScore).toBeLessThanOrEqual(1.0);
      expect(telemetry.chlorophyllIndex).toBeGreaterThanOrEqual(0.0);
      expect(["CRITICAL_STRESS", "MODERATE", "HEALTHY", "EXCELLENT"]).toContain(telemetry.vegetativeVigor);
      expect(telemetry.healthColor).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  describe("Regional Agri Geospatial Boundaries", () => {
    it("provides valid GeoJSON polygon rings for major agrarian districts", () => {
      const polygons = getAllDistrictPolygons();
      expect(polygons.length).toBe(BANGLADESH_AGRI_DISTRICTS.length);
      expect(polygons.length).toBeGreaterThan(4);

      // Verify each polygon is a closed or valid ring with latitude/longitude
      polygons.forEach((poly) => {
        expect(poly.length).toBeGreaterThanOrEqual(3);
        const [lat, lng] = poly[0];
        expect(lat).toBeGreaterThan(20);
        expect(lat).toBeLessThan(27);
        expect(lng).toBeGreaterThan(87);
        expect(lng).toBeLessThan(93);
      });
    });
  });

  describe("Commodity Market Price Feeds", () => {
    it("retrieves daily DAM wholesale quotes and individual crop benchmark", async () => {
      const quotes = await getLiveCommodityQuotes();
      expect(quotes.length).toBeGreaterThanOrEqual(5);

      const maizeQuote = getCommodityQuoteByCrop("Maize");
      expect(maizeQuote).not.toBeNull();
      expect(maizeQuote?.wholesalePriceBdtPerTon).toBeGreaterThan(20000);
      expect(maizeQuote?.dailyVolumeTons).toBeGreaterThan(100);
    });
  });
});
