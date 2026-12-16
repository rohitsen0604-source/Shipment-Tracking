import { randomBytes } from "crypto";

const TRACKING_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generates a collision-resistant, readable tracking number.
 * Combines a configurable prefix, UTC date (YYYYMMDD), and 6 crypto-random
 * ambiguity-free alphanumeric characters (>1B combinations per day).
 * Uniqueness is also enforced by PostgreSQL's UNIQUE index with retry-on-conflict.
 */
export const generateTrackingNumber = (
  prefix = process.env.TRACKING_PREFIX || "TRK"
): string => {
  const cleanPrefix =
    prefix.replace(/[^A-Z0-9]/gi, "").toUpperCase() || "TRK";

  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");

  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += TRACKING_ALPHABET[bytes[i] % TRACKING_ALPHABET.length];
  }

  return `${cleanPrefix}-${year}${month}${day}-${suffix}`;
};
