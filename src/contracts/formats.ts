import { z } from "zod";

const seconds = z.iso.datetime();
const minutes = z.iso.datetime({ precision: -1 });

/** Released UTC timestamps allow HH:mmZ as well as seconds and fractional seconds. */
export function utcTimestamp() {
  return z.string().refine(
    (value) => seconds.safeParse(value).success || minutes.safeParse(value).success,
    { message: "Invalid datetime" },
  ).meta({ format: "date-time" });
}

/** Accept the released UUID layout without imposing new version or variant checks. */
export function uuidString() {
  return z.guid({ error: "Invalid uuid" }).meta({ format: "uuid" });
}

// Zod 4 treats finite() as a no-op. Remember which nullable results were
// published as anyOf instead of changing every nullable numeric field.
export const separateBranches = z.registry();
export function nullableFinite() {
  return z.number().finite().register(separateBranches).nullable();
}
