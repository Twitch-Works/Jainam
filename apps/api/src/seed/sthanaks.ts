/**
 * Jain Sthanak Locator seed data (PLAN.md §4.8 addendum, added 2026-09-17).
 *
 * ⚠️ UNVERIFIED PLACEHOLDER DATA. Names are of real Jain community
 * organizations the model has some general awareness of, but nothing here
 * — name spelling, current existence, city, or especially the exact
 * coordinates (city-center approximations, not street addresses) — has
 * been confirmed against a live source. Do not treat as authoritative;
 * see REVIEW.md §17. This is the update path once real data is available.
 */
export const jainSthanaks = [
  {
    name: "Jain Center of Northern California",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Milpitas",
    region: "California",
    country: "USA",
    latitude: 37.4323,
    longitude: -121.8996,
  },
  {
    name: "Jain Center of America",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Queens",
    region: "New York",
    country: "USA",
    latitude: 40.736,
    longitude: -73.882,
  },
  {
    name: "Jain Society of Metropolitan Chicago",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Bartlett",
    region: "Illinois",
    country: "USA",
    latitude: 41.9963,
    longitude: -88.1848,
  },
  {
    name: "Jain Center of Southern California",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Buena Park",
    region: "California",
    country: "USA",
    latitude: 33.8675,
    longitude: -117.9981,
  },
  {
    name: "Siddhachalam (International Mahavir Jain Mission)",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Blairstown",
    region: "New Jersey",
    country: "USA",
    latitude: 40.9646,
    longitude: -74.9738,
  },
  {
    name: "Jain Society of Houston",
    note: "Unverified sample entry — confirm name, address and tradition before relying on this.",
    city: "Houston",
    region: "Texas",
    country: "USA",
    latitude: 29.7604,
    longitude: -95.3698,
  },
].map((row, i) => ({ ...row, sort_order: i }));
