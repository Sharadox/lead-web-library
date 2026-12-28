// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LeadCard } from "@sharadox/lead-web-library/lead-card";
import { testLeadView } from "@sharadox/lead-web-library/lead-test-view";
import { LEAD_WORDS } from "@sharadox/lead-web-library/lead-words";

afterEach(cleanup);
// Each button tells its look (the interface's classes are empty here), to see that no action is a bare word.
vi.mock("@sharadox/interface-web-library/button", async (original) => {
  const { Button } = await original<typeof import("@sharadox/interface-web-library/button")>();
  return {
    Button: (properties: Parameters<typeof Button>[0]) => (
      <Button {...properties} data-look={properties.look ?? "primary"} />
    ),
  };
});

const NOW = new Date("2027-01-05T12:00:00Z");
const base = { locale: "en", words: LEAD_WORDS.en, timeZone: "Europe/Lisbon", now: NOW } as const;

test("shows who, what, where from and what about, and an open lead's buttons", () => {
  render(
    <LeadCard
      {...base}
      lead={testLeadView({ itemTypeNames: ["Armchair", "Cushion"] })}
      onQuote={vi.fn()}
      onFollowUp={vi.fn()}
      onFollowUpFinish={vi.fn()}
      onLose={vi.fn()}
    />,
  );
  expect(screen.getByRole("heading", { name: "Ana Costa" })).toBeTruthy();
  expect(screen.getByText("Two armchairs to reupholster.")).toBeTruthy();
  expect(screen.getByText("Contact Form")).toBeTruthy();
  expect(screen.getByText("Armchair, Cushion")).toBeTruthy();
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
    "Make a Quotation",
    "Follow Up",
    "Mark as Lost",
  ]);
  // Every action is a real button: the quotation the main one, the others secondary, never a bare word.
  expect(screen.getAllByRole("button").map((button) => button.getAttribute("data-look"))).toEqual([
    "primary",
    "secondary",
    "secondary",
  ]);
});

test("a follow-up due: when, overdue once past, and Follow-Up Done", () => {
  const due = testLeadView({
    state: "following-up",
    partyName: null,
    nextFollowUpId: "01900000-0000-7000-8000-0000000000f1",
    nextFollowUpAt: new Date("2027-01-04T10:00:00Z"),
  });
  const finish = vi.fn();
  render(<LeadCard {...base} lead={due} onFollowUpFinish={finish} />);
  expect(screen.getByRole("heading", { name: "No Client Yet" })).toBeTruthy();
  expect(screen.getByText("Follow Up On 4 Jan 2027, 10:00")).toBeTruthy();
  expect(screen.getByText("Overdue")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Follow-Up Done" }));
  expect(finish).toHaveBeenCalled();
});

test("a closed lead has no buttons, and a lost one shows why", () => {
  render(
    <LeadCard
      {...base}
      lead={testLeadView({ state: "lost", lostReasonText: "Bought elsewhere.", source: "referral" })}
      onQuote={vi.fn()}
      onLose={vi.fn()}
    />,
  );
  expect(screen.queryAllByRole("button")).toEqual([]);
  expect(screen.getByText("Bought elsewhere.")).toBeTruthy();
  expect(screen.getByText("Referral")).toBeTruthy();
});

test("Follow Up opens its dialog, which starts the next day at 10:00 and closes once saved", async () => {
  const followUp = vi.fn(async () => true);
  render(<LeadCard {...base} lead={testLeadView()} onFollowUp={followUp} />);
  fireEvent.click(screen.getByRole("button", { name: "Follow Up" }));
  expect(screen.getByRole("dialog", { name: "Follow Up" })).toBeTruthy();
  fireEvent.change(screen.getByRole("textbox", { name: "Note" }), { target: { value: " Call about the fabric. " } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(followUp).toHaveBeenCalledWith("2027-01-06T10:00", "Call about the fabric.");
  expect(document.querySelector("dialog[open]:not([data-closing])")).toBeNull();
});

test("Mark as Lost asks why; a refused save keeps the dialog open, Cancel closes it", async () => {
  const lose = vi.fn(async () => false);
  render(<LeadCard {...base} lead={testLeadView()} onLose={lose} />);
  fireEvent.click(screen.getByRole("button", { name: "Mark as Lost" }));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(lose).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole("textbox", { name: "Reason" }), { target: { value: "Too far." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(lose).toHaveBeenCalledWith("Too far.");
  expect(screen.getByRole("dialog", { name: "Mark as Lost" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(document.querySelector("dialog[open]:not([data-closing])")).toBeNull();
});

test("a lead's buttons come after its details (who, what, where from, what about), as on a phone they show", () => {
  render(
    <LeadCard
      {...base}
      lead={testLeadView({ itemTypeNames: ["Armchair", "Cushion"] })}
      onQuote={vi.fn()}
      onLose={vi.fn()}
    />,
  );
  const button = screen.getByRole("button", { name: "Make a Quotation" });
  for (const detail of [
    screen.getByRole("heading", { name: "Ana Costa" }),
    screen.getByText("Two armchairs to reupholster."),
    screen.getByText("Contact Form"),
    screen.getByText("Armchair, Cushion"),
  ])
    expect(detail.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
