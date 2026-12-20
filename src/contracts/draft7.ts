import { z } from "zod";
import { separateBranches } from "./formats.js";

type Schema = Record<string, unknown>;

/**
 * Format Zod's native Draft 7 output for the released catalog and file exports.
 * Both describe values accepted by parse(), so fields with defaults stay optional.
 * The catalog points repeated schemas at their first use. Files are self-contained.
 */
export function draft7(schema: z.ZodType, mode: "catalog" | "inline"): Schema {
  const raw = z.toJSONSchema(schema, {
    target: "draft-07",
    io: "input",
    cycles: "throw",
    override({ jsonSchema }) {
      // Zod 4 adds machine limits to every integer, including union branches.
      if (jsonSchema.type === "integer") {
        if (jsonSchema.minimum === Number.MIN_SAFE_INTEGER) delete jsonSchema.minimum;
        if (jsonSchema.maximum === Number.MAX_SAFE_INTEGER) delete jsonSchema.maximum;
      }
    },
  });
  const seen = new Map<z.ZodType, string>();

  function visit(source: z.ZodType, json: Schema, path: string): Schema {
    const { $schema, default: fallback, description, ...body } = json;
    const metadata = description === undefined ? {} : { description };
    let node = source;
    while (node instanceof z.ZodOptional || node instanceof z.ZodDefault) {
      node = node.unwrap() as z.ZodType;
    }
    if (mode === "catalog") {
      const first = seen.get(node);
      if (first) return { $ref: first, ...metadata };
      seen.set(node, path);
    }

    if (node instanceof z.ZodObject) {
      const properties = body.properties as Record<string, Schema>;
      for (const [key, child] of Object.entries(properties)) {
        const token = key.replaceAll("~", "~0").replaceAll("/", "~1");
        properties[key] = visit(node.shape[key], child, path + "/properties/" + token);
      }
      if (node.def.catchall instanceof z.ZodUnknown) {
        body.additionalProperties = true;
      }
    } else if (node instanceof z.ZodArray) {
      body.items = visit(node.element as z.ZodType, body.items as Schema, path + "/items");
    } else if (node instanceof z.ZodRecord) {
      const keys = body.propertyNames as Schema | undefined;
      if (keys?.type === "string") delete keys.type;
      if (keys && !Object.keys(keys).length) delete body.propertyNames;
      body.additionalProperties = visit(
        node.valueType as z.ZodType,
        body.additionalProperties as Schema,
        path + "/additionalProperties",
      );
    } else if (
      node instanceof z.ZodNullable &&
      Array.isArray(body.type) &&
      separateBranches.has(node.unwrap())
    ) {
      body.anyOf = body.type.map((type) => ({ type }));
      delete body.type;
    }

    if (node instanceof z.ZodGUID && body.format === "uuid") delete body.pattern;

    // Keep the published byte order, including constraints following array items.
    const { type, items, propertyNames, ...keywords } = body;
    return {
      ...(type === undefined ? {} : { type }),
      ...(items === undefined ? {} : { items }),
      ...keywords,
      ...(propertyNames === undefined ? {} : { propertyNames }),
      ...(fallback === undefined ? {} : { default: fallback }),
      ...metadata,
      ...($schema === undefined ? {} : { $schema }),
    };
  }
  return visit(schema, raw, "#");
}
