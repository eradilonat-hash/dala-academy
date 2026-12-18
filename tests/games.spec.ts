import { test, expect } from "@playwright/test";
test("timeline drag and replay, no double XP", async ({ page: p }) => {
  await p.goto("/games/timeline");
  const rows = p.locator(".sort");
  await rows.nth(2).dragTo(rows.nth(0));
  await expect(rows.first()).toContainText("миллиард");
  for (let round = 0; round < 2; round++) {
    for (const [i, word] of [
      "Түрік",
      "Қазақ хандығы",
      "Алаш",
      "Тың игеру",
      "миллиард",
    ].entries()) {
      const target = rows.filter({ hasText: word });
      for (
        let j = 0;
        j < 5 && !((await rows.nth(i).textContent()) || "").includes(word);
        j++
      )
        await target.getByRole("button", { name: "Жоғары" }).click();
    }
    await p.getByText("Тексеру", { exact: true }).click();
    await expect(p.locator("h3")).toContainText("100 / 100");
    await p.getByText("Қайта ойнау").click();
  }
  await p.goto("/dashboard");
  await expect(p.getByText("80 XP", { exact: true })).toBeVisible();
});
test("map and game", async ({ page: p }) => {
  await p.goto("/map");
  await p.getByLabel("Жақындату").click();
  await p.getByLabel("Бастапқы көрініс").click();
  await p.getByRole("button", { name: "Энеолит", exact: true }).click();
  await expect(p.locator("h3")).toHaveText("Ботай");
  await p.getByText("Сабаққа өту").click();
  await expect(p).toHaveURL(/lesson\/botai/);
  await p.goto("/games/atlas");
  for (let i = 0; i < 6; i++) {
    await p.locator(".marker text").nth([3, 1, 5, 0, 2, 4][i]).click();
    await p
      .getByRole("button", {
        name: i === 5 ? "Нәтиже" : "Келесі орын",
        exact: true,
      })
      .click();
  }
  await expect(p.locator("h3")).toContainText("100 / 100");
});
test("farm on mobile", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto("/games/farm");
  await p.getByRole("slider").press("End");
  await p.getByRole("checkbox").uncheck();
  for (let i = 0; i < 4; i++) await p.getByText("Жылды аяқтау").click();
  await p.getByText("Нәтижені көру").click();
  await expect(p.getByText(/9 млн гектар/)).toBeVisible();
});
test("who", async ({ page: p }) => {
  await p.goto("/games/who");
  for (let i = 0; i < 4; i++) {
    await p.locator(".option").first().click();
    await p.getByText(i === 3 ? "Нәтижені көру" : "Келесі сұрақ").click();
  }
  await expect(p.locator("h3")).toContainText("/ 100");
});
