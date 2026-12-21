import type { Kysely } from "kysely";
import type { z } from "zod";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

/** The four ways of an Action in the account system. */
export type LeadOperationWay = "create" | "read" | "write" | "delete";

/**
 * One operation an API (and an agent) can call, declared once: its name (`lead-<verb>`, served at `/api/lead/<verb>`),
 * the way of the `lead` Action it needs, what it does, its input and output schemas, and what runs it with the parsed
 * input. It throws a `LeadRefusal` (or interface-web-library's `PageInputError`) for the application to answer as a
 * refusal.
 */
export interface LeadOperation<Input extends z.ZodType = z.ZodType, Output extends z.ZodType = z.ZodType> {
  name: string;
  way: LeadOperationWay;
  description: string;
  input: Input;
  output: Output;
  run: (database: Kysely<LeadDatabase>, input: z.infer<Input>) => Promise<z.infer<Output>>;
}
