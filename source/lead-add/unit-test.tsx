// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ToastProvider } from "@sharadox/interface-web-library/toast";
import { LeadAdd } from "@sharadox/lead-web-library/lead-add";
import { LEAD_WORDS } from "@sharadox/lead-web-library/lead-words";

afterEach(cleanup);

const ITEM_TYPES = [
  { id: "01900000-0000-7000-8000-000000000003", name: "Sofa" },
  { id: "01900000-0000-7000-8000-000000000004", name: "Curtain" },
];

const show = (create: Parameters<typeof LeadAdd>[0]["create"], itemTypes = ITEM_TYPES, locale: "en" | "pt" = "en") =>
  render(
    <ToastProvider label="Notifications" dismissLabel="Dismiss">
      <LeadAdd locale={locale} itemTypes={itemTypes} create={create} />
    </ToastProvider>,
  );

test("Add Lead opens a form; Save makes the lead with what it is about, then closes", async () => {
  const create = vi.fn(async () => null);
  show(create);
  fireEvent.click(screen.getByRole("button", { name: "Add Lead" }));
  expect(screen.getByRole("dialog", { name: "Add Lead" })).toBeTruthy();
  fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "   " } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(create).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "Phoned about a sofa." } });
  fireEvent.click(screen.getByRole("checkbox", { name: "Sofa" }));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(create).toHaveBeenCalledWith({ messageText: "Phoned about a sofa.", itemTypeIds: [ITEM_TYPES[0]!.id] });
  expect(document.querySelector("dialog[open]:not([data-closing])")).toBeNull();
  expect(screen.getByText("Done.")).toBeTruthy();
});

test("a refusal keeps the form open with why; Cancel closes it; no item types, no choices", async () => {
  const create = vi.fn(async () => ({ reason: "rate-limit" }));
  show(create, [], "pt");
  fireEvent.click(screen.getByRole("button", { name: "Adicionar Pedido" }));
  expect(screen.queryByRole("group")).toBeNull();
  fireEvent.change(screen.getByRole("textbox", { name: "Mensagem" }), { target: { value: "Almofadas." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
  expect(screen.getByText("Isto não pode ser feito agora.")).toBeTruthy();
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(document.querySelector("dialog[open]:not([data-closing])")).toBeNull();
});

test("takes the application's words, and closes by its close button", () => {
  render(
    <ToastProvider label="Notifications" dismissLabel="Dismiss">
      <LeadAdd locale="en" words={{ ...LEAD_WORDS.en, add: "New Request" }} itemTypes={[]} create={vi.fn()} />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "New Request" }));
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(document.querySelector("dialog[open]:not([data-closing])")).toBeNull();
});
