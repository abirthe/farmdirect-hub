/**
 * Details of the business running this marketplace, read from the build environment
 * (see .env.example). Nothing about a particular operator is built in.
 */
const read = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** The bKash number buyers send escrow payments to. */
export const BKASH_NUMBER = read(import.meta.env.VITE_BKASH_NUMBER);
