import { test, expect } from "@playwright/test";
import ids from "./browser-examples.json";

/** Every tool that needs the browser (canvas, audio) runs its own "Try an example" in a real page. Node tests cover the rest (packages/tools/src/examples.test.ts). */
test.describe.configure({ mode: "parallel" });
for (const id of ids as string[]) {
  test(`example runs: ${id}`, async ({ page }) => {
    test.setTimeout(45_000);
    await page.goto(`/tools/${id}/`);
    await page.getByRole("button", { name: "Try an example" }).click();
    const run = page.getByRole("button", { name: /^(Run|Generate)/ });
    await expect(run).toBeEnabled({ timeout: 15_000 });
    await run.click();
    const err = page.locator('[role="alert"].notice');
    const ok = page.locator('[aria-label="Result"]');
    await expect(err.or(ok).first()).toBeVisible({ timeout: 30_000 });
    expect(await err.count() ? await err.first().innerText() : "").toBe("");
  });
}

/** The same check for tools with the new page: the example gives a result, the button names the task, nothing scrolls sideways on a phone. */
const NEW = ["pdf-merge", "image-compressor", "json-formatter", "emi-calculator", "password-generator", "pos-bill-generator", "password-strength-checker"];
for (const id of NEW) for (const width of [390, 768, 1280, 1600]) test(`new page works: ${id} at ${width}`, async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewportSize({ width, height: 900 }); await page.goto(`/tools/${id}/`); await page.waitForSelector("html[data-ready]", { state: "attached" });
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); expect(await sideways()).toBeLessThanOrEqual(0);
  const example = page.getByRole("button", { name: /Try an example|Fill the form with this sample/ }); if (id !== "emi-calculator" && id !== "password-generator") await example.click();
  // A checker that answers as you type has nothing to press; every other tool has one clearly named button.
  const main = page.locator(".tk [data-main-action]"); if (id !== "password-strength-checker") { await expect(main.first()).toBeEnabled({ timeout: 15_000 }); expect((await main.first().innerText()).trim()).not.toMatch(/^(Run|Generate|Submit|Go)$/); }
  if (id === "pdf-merge" || id === "image-compressor") await main.first().click();
  await expect(page.locator(".tk-done, .tk-answer, .tk-verdict, .tk-made, .tk-out, .tk-paper img").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".tk-error")).toHaveCount(0); expect(await sideways()).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});
