import { expect, test } from "@playwright/test";

const viewport = { width: 360, height: 800 };

test("language options stay inside a narrow portrait viewport", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport, hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("nanobot.locale", "en"));
    await page.route("**/api/commands", (route) => route.fulfill({ json: { commands: [] } }));
    await page.goto("/browser/fixture.html?case=theme-toggle&mobile");

    await page.getByTestId("topbar-global-menu").click();
    const trigger = page.getByRole("menuitem", { name: /Language/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const option = page.getByRole("menuitem", { name: "English", exact: true });
    await expect(option).toBeVisible();

    const box = (await option.boundingBox())!;
    console.log("LANGUAGE_OPTION_BOX", JSON.stringify({ viewport, box }));
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  } finally {
    await context.close();
  }
});
