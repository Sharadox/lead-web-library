import type { LeadRefusalReason } from "@sharadox/lead-web-library/lead-refusal/type";

/**
 * A lead operation refused for a known reason (`lead-not-found`, `lead-closed`, `follow-up-not-found`,
 * `follow-up-done`): the operations answer it as `{ refused: reason }`, and screens translate it.
 *
 * @example
 * throw new LeadRefusal("lead-closed");
 */
export class LeadRefusal extends Error {
  readonly reason: LeadRefusalReason;
  constructor(reason: LeadRefusalReason) {
    super(reason);
    this.name = "LeadRefusal";
    this.reason = reason;
  }
}

/**
 * Whether something thrown is a `LeadRefusal`.
 *
 * @example
 * if (isLeadRefusal(error)) return { refused: error.reason };
 */
export function isLeadRefusal(error: unknown): error is LeadRefusal {
  return error instanceof LeadRefusal;
}
