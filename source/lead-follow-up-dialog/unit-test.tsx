// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LeadFollowUpDialog } from "@sharadox/lead-web-library/lead-follow-up-dialog";
import { LEAD_WORDS } from "@sharadox/lead-web-library/lead-words";

afterEach(cleanup);

test("saves nothing without a moment or a note; a refused save stays open; Cancel closes", async () => {
  const onSave = vi.fn(async () => false);
  const onClose = vi.fn();
  render(
    <LeadFollowUpDialog open onClose={onClose} locale="en" words={LEAD_WORDS.en} defaultDueAt="" onSave={onSave} />,
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Note" }), { target: { value: "Call." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(onSave).not.toHaveBeenCalled();
  cleanup();
  render(
    <LeadFollowUpDialog
      open
      onClose={onClose}
      locale="en"
      words={LEAD_WORDS.en}
      defaultDueAt="2027-01-06T10:00"
      onSave={onSave}
    />,
  );
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(onSave).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole("textbox", { name: "Note" }), { target: { value: "Call." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(onSave).toHaveBeenCalledWith("2027-01-06T10:00", "Call.");
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onClose).toHaveBeenCalled();
});
