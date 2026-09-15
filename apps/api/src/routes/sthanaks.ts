import type { FastifyPluginAsync } from "fastify";
import { nearbySthanaksQuerySchema, type JainSthanak } from "@jainam/shared";
import { serviceClient } from "../lib/supabase.js";
import { assertNoDbError } from "../lib/http.js";

type SthanakRow = {
  id: string;
  name: string;
  note: string | null;
  city: string;
  region: string | null;
  country: string;
  latitude: number;
  longitude: number;
};

const toSthanak = (row: SthanakRow): JainSthanak => ({
  id: row.id,
  name: row.name,
  note: row.note,
  city: row.city,
  region: row.region,
  country: row.country,
  latitude: row.latitude,
  longitude: row.longitude,
});

// Haversine distance in km — the dataset is small (a handful of seeded
// rows), so computing this in-process beats standing up PostGIS for now.
const EARTH_RADIUS_KM = 6371;
function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const sthanakRoutes: FastifyPluginAsync = async (app) => {
  // Jain Sthanak Locator (PLAN.md §4.8 addendum, added 2026-09-17).
  // ⚠️ Seed content is unverified placeholder data — see REVIEW.md §17.
  // `?lat=&lng=` (device location) sorts nearest-first and adds
  // `distanceKm`; without it, rows come back in the seeded sort order.
  app.get("/sthanaks", async (request) => {
    const { lat, lng } = nearbySthanaksQuerySchema.parse(request.query);

    const { data, error } = await serviceClient
      .from("jain_sthanaks")
      .select("id, name, note, city, region, country, latitude, longitude")
      .order("sort_order", { ascending: true });
    assertNoDbError(app, error, "load Jain sthanaks");

    const rows = ((data ?? []) as SthanakRow[]).map(toSthanak);
    if (lat === undefined || lng === undefined) return { sthanaks: rows };

    const withDistance: JainSthanak[] = rows
      .map((s) => ({ ...s, distanceKm: Math.round(distanceKm(lat, lng, s.latitude, s.longitude) * 10) / 10 }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    return { sthanaks: withDistance };
  });
};

export default sthanakRoutes;
