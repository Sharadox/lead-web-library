import { expect, test } from "vitest";
import { LeadRefusal, isLeadRefusal } from "@sharadox/lead-web-library/lead-refusal";

test("a refusal carries its reason", () => {
  const refusal = new LeadRefusal("lead-closed");
  expect(refusal).toBeInstanceOf(Error);
  expect(refusal.name).toBe("LeadRefusal");
  expect(refusal.reason).toBe("lead-closed");
  expect(refusal.message).toBe("lead-closed");
  expect(isLeadRefusal(refusal)).toBe(true);
  expect(isLeadRefusal(new Error("lead-closed"))).toBe(false);
});
