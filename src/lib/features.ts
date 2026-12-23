/**
 * Feature flags. The core loop (listing, order, escrow, delivery, disputes) is always on.
 * Modules that are not proven with users yet are off until listed in VITE_FEATURES,
 * e.g. VITE_FEATURES=rfq,forward  or  VITE_FEATURES=all  (see docs/DECISIONS.md).
 */
const enabled = new Set(
  ((import.meta.env.VITE_FEATURES as string | undefined) ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
);

export const featureOn = (name: string): boolean => enabled.has("all") || enabled.has(name);

const PATH_FEATURE: Record<string, string> = {
  "/rfq": "rfq",
  "/forward": "forward",
  "/financing": "financing",
  "/forecasts": "forecasts",
  "/reports": "reports",
};

export const pathEnabled = (href: string): boolean => {
  const feature = PATH_FEATURE[href];
  return !feature || featureOn(feature);
};
