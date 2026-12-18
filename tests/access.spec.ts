import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("accessibility scan on key screens", async ({ page: p }) => {
  test.setTimeout(120000);
  for (const path of [
    "/",
    "/dashboard",
    "/map",
    "/games/farm",
    "/lesson/tyn",
    "/courses",
    "/login",
  ]) {
    await p.goto(path);
    await p.locator("h1,h2").first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([]);
  }
});
test("mobile cabinet and lesson controls", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto("/dashboard");
  await p.locator(".more").click();
  await p.locator(".sidebar").getByRole("link", { name: "Ойындар" }).click();
  await expect(p).toHaveURL(/games$/);
  await p.goto("/lesson/tyn");
  await p
    .getByText(/Қысқаша конспект/)
    .first()
    .click();
  await expect(p.getByText(/Астық өндіру өскенімен/)).toBeVisible();
  await p
    .locator(".steps")
    .getByText(/Негізгі даталар/)
    .click();
  await p.getByText("1956 жыл", { exact: true }).click();
  await expect(p.locator(".read .box")).toContainText("миллиард");
  await p
    .locator(".steps")
    .getByText(/Тарихи карта/)
    .click();
  await expect(p.locator(".info h3")).toHaveText("Қостанай");
  await p
    .locator(".steps")
    .getByText(/Терминдер/)
    .click();
  await p.locator("summary").first().press("Enter");
  await expect(p.locator("details[open]")).toHaveCount(1);
  await p
    .locator(".steps")
    .getByText(/Интерактивті тапсырма/)
    .click();
  await p.locator(".option").first().click();
  await p.getByText("Нәтижені көру").click();
  await p.getByText("Тестті бастау").click();
  await expect(p.locator(".option")).toHaveCount(3);
});
