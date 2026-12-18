import { describe, expect, test } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { docsPages } from "@/content/docsPages";
import { links } from "@/content/links";
import { externalLinkName } from "@/test/externalLinkName";
import { renderRoute } from "@/test/renderRoute";

// The header links show in the wide layout, and the menu button in the phone layout. The
// end-to-end tests check the real widths.

async function openMenu() {
  const user = userEvent.setup();
  const menuButton = await screen.findByRole("button", { name: "Open menu" });
  await user.click(menuButton);
  const menu = screen.getByRole("dialog", { name: "Menu" });
  return { user, menuButton, menu };
}

async function expectMenuClosed(menuButton: HTMLElement) {
  await waitFor(() => {
    expect(screen.queryByRole("dialog", { name: "Menu" })).toBeNull();
  });
  await waitFor(() => {
    expect(menuButton).toHaveFocus();
  });
  expect(menuButton).toHaveAttribute("aria-expanded", "false");
}

describe("Header", () => {
  test("links to Home, the docs, Versions, NuGet and the library repository", async () => {
    renderRoute("/");

    const header = within(await screen.findByRole("banner"));
    const nav = within(header.getByRole("navigation", { name: "Main" }));
    expect(header.getByRole("link", { name: "JWT Validator" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(nav.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(nav.getByRole("link", { name: "Versions" })).toHaveAttribute(
      "href",
      "/versions",
    );
    expect(
      nav.getByRole("link", { name: externalLinkName("NuGet") }),
    ).toHaveAttribute("href", links.nugetPackage);
    expect(
      nav.getByRole("link", { name: externalLinkName("GitHub") }),
    ).toHaveAttribute("href", links.libraryRepository);
  });

  test.each([
    ["/docs/validator", "Docs"],
    ["/versions", "Versions"],
  ])("on %s it marks %s as the current page", async (path, current) => {
    renderRoute(path);

    const nav = within(
      within(await screen.findByRole("banner")).getByRole("navigation", {
        name: "Main",
      }),
    );
    for (const name of ["Docs", "Versions"]) {
      const link = nav.getByRole("link", { name });
      if (name === current) {
        expect(link).toHaveAttribute("aria-current", "page");
      } else {
        expect(link).not.toHaveAttribute("aria-current");
      }
    }
  });

  test("on Home it marks no header link as the current page", async () => {
    renderRoute("/");

    const banner = within(await screen.findByRole("banner"));
    for (const link of banner.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });

  test("opens links to other sites in the same tab", async () => {
    renderRoute("/");

    const header = within(await screen.findByRole("banner"));
    for (const link of header.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("target");
    }
  });
});

// Plan section 7.2, test 3 (spec section 6.1.2, items 2 to 4).
describe("Menu", () => {
  test("opens from the menu button and moves focus into the panel", async () => {
    renderRoute("/", "phone");

    const { menuButton, menu } = await openMenu();

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(menu).toContainElement(document.activeElement as HTMLElement);
  });

  test("holds every header link and the docs list", async () => {
    renderRoute("/", "phone");

    const { menu } = await openMenu();

    const nav = within(within(menu).getByRole("navigation", { name: "Main" }));
    expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(nav.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(nav.getByRole("link", { name: "Versions" })).toBeVisible();
    expect(
      nav.getByRole("link", { name: externalLinkName("NuGet package") }),
    ).toHaveAttribute("href", links.nugetPackage);
    expect(
      nav.getByRole("link", { name: externalLinkName("GitHub") }),
    ).toHaveAttribute("href", links.libraryRepository);
    expect(nav.getByRole("list", { name: "Guides" })).toBeVisible();
    expect(nav.getByRole("link", { name: "Validator" })).toHaveAttribute(
      "href",
      "/docs/validator",
    );
  });

  test("closes when the reader selects a link, and shows that page", async () => {
    const router = renderRoute("/", "phone");
    const { user, menuButton, menu } = await openMenu();

    await user.click(within(menu).getByRole("link", { name: "Versions" }));

    await expectMenuClosed(menuButton);
    expect(router.state.location.pathname).toBe("/versions");
  });

  test("Docs opens the first docs page and closes the menu", async () => {
    const router = renderRoute("/", "phone");
    const { user, menuButton, menu } = await openMenu();

    await user.click(within(menu).getByRole("link", { name: "Docs" }));

    await expectMenuClosed(menuButton);
    expect(router.state.location.pathname).toBe(`/docs/${docsPages[0].slug}`);
  });

  test("closes on the close button", async () => {
    renderRoute("/", "phone");
    const { user, menuButton, menu } = await openMenu();

    await user.click(within(menu).getByRole("button", { name: "Close menu" }));

    await expectMenuClosed(menuButton);
  });

  test("closes on Escape", async () => {
    renderRoute("/", "phone");
    const { user, menuButton } = await openMenu();

    await user.keyboard("{Escape}");

    await expectMenuClosed(menuButton);
  });

  test("closes when the reader selects outside the panel", async () => {
    renderRoute("/", "phone");
    const { user, menuButton } = await openMenu();

    // The backdrop is hidden from screen readers, so it has no role to find it by.
    const backdrop = document.querySelector(".MuiBackdrop-root")!;
    await user.click(backdrop);

    await expectMenuClosed(menuButton);
  });
});
