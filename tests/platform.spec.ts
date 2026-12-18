import { test, expect } from "@playwright/test";
import { catalog, games, grades } from "../lib/catalog";
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];
test("pages, layout and console", async ({ page: p }) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const routes = [
    "/",
    "/courses",
    "/videos",
    "/games",
    "/map",
    "/login",
    "/register",
    "/dashboard",
    "/library",
    "/achievements",
    "/ai",
    "/profile",
    ...catalog.map((l) => "/lesson/" + l[0]),
    ...grades.map((g) => "/courses/" + g),
    ...games.map((g) => "/games/" + g[0]),
    ...[
      "",
      "/classes",
      "/students",
      "/work",
      "/tests",
      "/lessons",
      "/stats",
      "/results",
    ].map((s) => "/teacher" + s),
  ];
  for (const path of routes) {
    if (path === "/teacher") {
      await p.goto("/login");
      await p.getByRole("button", { name: "Демо мұғалім" }).click();
      await p.waitForURL("**/teacher");
    }
    const res = await p.goto(path);
    expect(res?.ok(), path).toBeTruthy();
    await p.locator(path === "/" ? "h1" : "main .workspace").waitFor();
    await p.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      const w = await p.evaluate(() => document.documentElement.scrollWidth);
      if (w > width + 1) errors.push(path + " " + width + " => " + w);
      if (path === "/")
        await p.screenshot({ path: "test-results/home-" + width + ".png" });
    }
  }
  expect([...new Set(errors)]).toEqual([]);
});
test("navigation, registration, keyboard, local search and profile", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/");
  await p.getByRole("button", { name: "Мәзір" }).click();
  await p.keyboard.press("Escape");
  await expect(p.locator("nav")).toBeHidden();
  await p.getByText("Тіркелу", { exact: true }).click();
  await p.getByLabel("Бүркеншік ат").fill("Самал");
  await p.getByLabel("Сынып").selectOption("10");
  await p.getByRole("button", { name: "Тіркелу" }).click();
  await expect(p.locator("h1")).toContainText("Самал");
  await p.goto("/ai");
  await p.getByLabel("Сұрақ").fill("эрозия");
  await p.getByLabel("Сұрақ").press("Enter");
  await expect(p.locator(".box")).toContainText("топырақ");
  await p.reload();
  await expect(p.locator(".box")).toContainText("топырақ");
  await p.getByText("Хат алмасу тарихын тазарту").click();
  await p.goto("/library");
  await p.getByRole("searchbox").fill("Ботай");
  await expect(p.locator("details").first()).toContainText("Ботай");
  await p.goto("/profile");
  await p.getByText("Жүйеден шығу").click();
  await p.waitForURL("**/");
  await p.goto("/login");
  await p.getByLabel("Бүркеншік ат").fill("Самал");
  await p.getByRole("button", { name: "Кіру", exact: true }).click();
  await expect(p.locator("h1")).toContainText("Самал");
});
test("intro, sound, scenery, scrolling and sections", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto("/");
  await p.getByRole("button", { name: "Өткізу" }).click();
  await p.getByRole("button", { name: "Дыбысты қосу" }).click();
  await p.getByRole("button", { name: "Дыбысты өшіру" }).click();
  await p.getByRole("button", { name: "Келесі көрініс" }).click();
  await expect(p.locator(".land")).toHaveAttribute("src", "/art/18.webp");
  await p.getByLabel("Алдыңғы көрініс").click();
  await p.locator(".down").click();
  await p.getByLabel("Келесі дәуір").click();
  await p.locator(".grades button").nth(5).click();
  await expect(p.locator(".feature")).toContainText("Тың игеру саясаты");
  await p
    .locator('section.wrap.block:has(a[href="/map"])')
    .scrollIntoViewIfNeeded();
  await expect(p.locator(".marker")).toHaveCount(9);
  await p.reload();
  await expect(p.locator(".intro")).toHaveCount(0);
});
