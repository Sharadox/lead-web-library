import { expect, test } from "vitest";
import { LEAD_WORDS, explainRefusal } from "@sharadox/lead-web-library/lead-words";

test("both languages have every word", () => {
  const keys = (value: object): string[] =>
    Object.entries(value).flatMap(([key, entry]) =>
      typeof entry === "object" ? keys(entry as object).map((inner) => `${key}.${inner}`) : [key],
    );
  expect(keys(LEAD_WORDS.pt)).toEqual(keys(LEAD_WORDS.en));
});

test("explains the library's refusals, and any other in general words", () => {
  expect(explainRefusal(LEAD_WORDS.en, "lead-closed")).toBe("This lead is closed already.");
  expect(explainRefusal(LEAD_WORDS.pt, "job-not-found")).toBe("Isto não pode ser feito agora.");
  expect(explainRefusal(LEAD_WORDS.en, "toString")).toBe("This can't be done now.");
});
