// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LeadLoseDialog } from "@sharadox/lead-web-library/lead-lose-dialog";
import { LEAD_WORDS } from "@sharadox/lead-web-library/lead-words";

afterEach(cleanup);

test("saves the reason, then closes; nothing without one", async () => {
  const onSave = vi.fn(async () => true);
  const onClose = vi.fn();
  render(<LeadLoseDialog open onClose={onClose} words={LEAD_WORDS.pt} onSave={onSave} />);
  fireEvent.change(screen.getByRole("textbox", { name: "Motivo" }), { target: { value: "   " } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
  expect(onSave).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole("textbox", { name: "Motivo" }), { target: { value: " Comprou noutro lado. " } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
  expect(onSave).toHaveBeenCalledWith("Comprou noutro lado.");
  expect(onClose).toHaveBeenCalledTimes(1);
});
