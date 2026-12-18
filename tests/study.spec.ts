import { test, expect } from "@playwright/test";
import { lessons } from "../lib/lessons";
test("film, checkpoints and resume", async ({ page: p }) => {
  await p.goto("/lesson/tyn");
  const v = p.locator("video");
  await expect
    .poll(() => v.evaluate((el: HTMLVideoElement) => el.duration))
    .toBe(359);
  await p.getByRole("button", { name: "Ойнату" }).click();
  await expect
    .poll(() => v.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0.1);
  await p.getByLabel("Толық экран").click();
  await expect
    .poll(() => p.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await p.getByLabel("Толық экран").click();
  await p.getByLabel("Дыбыс деңгейі").press("ArrowLeft");
  await expect
    .poll(() => v.evaluate((el: HTMLVideoElement) => el.volume))
    .toBeCloseTo(0.95);
  await p.getByLabel("Жылдамдық").selectOption("1.5");
  await p.getByLabel("Қазақша субтитр").click();
  await expect
    .poll(() =>
      v.evaluate((el: HTMLVideoElement) => el.textTracks[0].cues?.length),
    )
    .toBeGreaterThan(20);
  await v.evaluate((el: HTMLVideoElement) => (el.currentTime = 115.7));
  await p.locator(".checkpoint .chip").first().click();
  await p.getByText("Жалғастыру", { exact: true }).click();
  await p.getByRole("button", { name: "Кідірту" }).click();
  await p.reload();
  await expect
    .poll(() => v.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(115);
});
for (const l of lessons.filter((l) => [5, 10].includes(l.grade)))
  test("lesson " + l.id, async ({ page: p }) => {
    await p.goto("/lesson/" + l.id);
    for (const word of [
      "Қысқаша конспект",
      "Негізгі даталар",
      "Терминдер",
      "Интерактивті тапсырма",
      "Тест",
    ]) {
      await p.locator(".steps").getByText(word).click();
    }
    for (const [i, q] of l.quiz.entries()) {
      await p.locator(".option").nth(q.answer).click();
      await p
        .getByText(i === l.quiz.length - 1 ? "Нәтижені көру" : "Келесі сұрақ", {
          exact: true,
        })
        .click();
    }
    await expect(p.getByText("Баға · 100%")).toBeVisible();
    await p.goto("/dashboard");
    await p.reload();
    await expect(p.getByText("100 XP", { exact: true })).toBeVisible();
  });
