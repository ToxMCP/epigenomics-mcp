import type { z } from "zod";
import { draft7 } from "../contracts/draft7.js";
import type { StandardSchemaWithJSON } from "@modelcontextprotocol/server";

/** Expose Zod 4 validation and the released Draft 7 catalog at the SDK boundary. */
export function toMcpSchema<T extends z.ZodType>(
  schema: T,
): StandardSchemaWithJSON<z.input<T>, z.output<T>> {
  return {
    "~standard": {
      version: 1,
      vendor: "epigenomics-zod4",
      validate: async (value: unknown) => {
        const result = await schema.safeParseAsync(value);
        if (result.success) {
          return { value: result.data };
        }
        return {
          issues: result.error.issues.map(({ message, path }) => ({ message, path })),
        };
      },
      jsonSchema: {
        input: () => draft7(schema, "catalog"),
        output: () => draft7(schema, "catalog"),
      },
    },
  };
}
