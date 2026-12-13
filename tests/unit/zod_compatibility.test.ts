import { describe, expect, it } from "vitest";
import { z } from "zod";
import { BaseEnvelopeSchema } from "../../src/contracts/base.js";
import { CoordinateConversionInputSchema } from "../../src/contracts/coordinate_conversion.js";
import { draft7 } from "../../src/contracts/draft7.js";
import { ConfigSchema } from "../../src/epimcp/config.js";
import { toMcpSchema } from "../../src/epimcp/standard_schema.js";
import { MappingCountSummarySchema } from "../../src/reports/mapping_report.js";
import { NumericDoseSummarySchema } from "../../src/response_pattern/assessment.js";

describe("released contracts under Zod 4", () => {
  it("parses missing and partial configuration blocks through their nested defaults", () => {
    const defaults = ConfigSchema.parse({});
    const partial = ConfigSchema.parse({ coordinateDefaults: { defaultGenomeBuild: "hg19" } });
    expect(partial).toEqual({
      ...defaults,
      coordinateDefaults: { ...defaults.coordinateDefaults, defaultGenomeBuild: "hg19" },
    });
    expect(ConfigSchema.safeParse({ fileAccess: { maxRowLimit: 0 } }).success).toBe(false);
  });

  it("accepts each released UTC precision without changing the value", () => {
    const field = BaseEnvelopeSchema.shape.createdAt;
    for (const time of ["12:34Z", "12:34:56Z", "12:34:56.789123Z"]) {
      const value = "2024-02-29T" + time;
      expect(field.parse(value)).toBe(value);
    }
    for (const value of ["2023-02-29T12:34Z", "2024-02-29T24:00Z", "2024-02-29T12:34+01:00"]) {
      expect(field.safeParse(value).success).toBe(false);
    }
  });

  it("keeps UUID layout validation independent of version and variant", () => {
    const field = BaseEnvelopeSchema.shape.objectId;
    const id = "01234567-89ab-cdef-0123-456789ABCDEF";
    expect(field.parse(id)).toBe(id);
    expect(field.safeParse(id.slice(1)).success).toBe(false);
    expect(field.safeParse(id.replace("A", "G")).success).toBe(false);
  });

  it("accepts sparse mapping counts and rejects unknown categories or negative counts", () => {
    const { byMethod, byConfidence } = MappingCountSummarySchema.shape;
    expect(byMethod.parse({ nearest_gene: 3 })).toEqual({ nearest_gene: 3 });
    expect(byConfidence.parse({})).toEqual({});
    expect(byMethod.safeParse({ unrecognized: 1 }).success).toBe(false);
    expect(byConfidence.safeParse({ high: -1 }).success).toBe(false);
  });

  it("rejects unsafe coordinates and non-finite results while retaining null means", () => {
    const { start } = CoordinateConversionInputSchema.shape;
    expect(start.parse(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    expect(start.safeParse(Number.MAX_SAFE_INTEGER + 1).success).toBe(false);
    const { mean } = NumericDoseSummarySchema.shape;
    expect(mean.parse(null)).toBeNull();
    expect(mean.safeParse(Infinity).success).toBe(false);
  });

  it("escapes catalog references while keeping records inline in file exports", () => {
    const value = z.object({ score: z.number().int().min(0).max(10) }).strict();
    const schema = z.object({ "a/b~": value, items: z.array(value) }).strict();
    expect(draft7(schema, "catalog")).toMatchObject({
      properties: { items: { items: { $ref: "#/properties/a~1b~0" } } },
    });
    expect(draft7(schema, "inline")).toMatchObject({
      properties: { items: { items: { properties: {
        score: { type: "integer", minimum: 0, maximum: 10 },
      } } } },
    });
  });

  it("applies defaults, preserves issue paths and advertises optional defaults in both directions", async () => {
    const schema = z.object({ flag: z.boolean().default(false), count: z.number() }).strict();
    const standard = toMcpSchema(schema)["~standard"];
    expect(await standard.validate({ count: 1 })).toEqual({ value: { count: 1, flag: false } });
    expect(await standard.validate({ count: "1" })).toMatchObject({ issues: [{ path: ["count"] }] });
    for (const side of ["input", "output"] as const) {
      expect(standard.jsonSchema[side]({ target: "draft-07" })).toMatchObject({
        required: ["count"],
        properties: { flag: { type: "boolean", default: false } },
        additionalProperties: false,
      });
    }
  });
});
