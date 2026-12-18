import { test, expect } from "@playwright/test";
test("create, join, assign, submit, export", async ({ page: p }) => {
  await p.goto("/login");
  await p.getByRole("button", { name: "Демо мұғалім", exact: true }).click();
  await p.getByText("Сынып құру", { exact: true }).click();
  await p.getByLabel("Сынып атауы").fill("5 А");
  await p.getByRole("button", { name: "Сынып құру" }).click();
  const code = await p.locator("code").innerText();
  await p.goto("/teacher/tests");
  await p.getByLabel("Сабақ атауы").fill("Ботай тесті");
  await p.getByLabel("Сабақ мәтіні").fill("Ботай — энеолит қонысы.");
  await p.getByText("Сұрақ қосу").click();
  await p
    .getByLabel("Сұрақ", { exact: true })
    .fill("Ботай қай дәуірге жатады?");
  for (let i = 1; i <= 3; i++)
    await p
      .getByLabel(i + "-жауап")
      .fill(["Энеолит", "Қола", "Орта ғасырлар"][i - 1]);
  await p.getByLabel("Түсіндірме").fill("Энеолит дәуірі");
  await p.getByRole("button", { name: "Сақтау" }).click();
  await expect(p.getByText("Алдын ала көру")).toBeVisible();
  await p.goto("/teacher/work");
  await p
    .getByLabel("Сабақ", { exact: true })
    .selectOption({ label: "Ботай тесті" });
  await p.getByLabel("Мерзімі").fill("2035-09-01");
  await p.getByText("Тапсырма беру").click();
  await expect(p.getByText(/2035-09-01/)).toBeVisible();
  await p.goto("/login");
  await p.getByText("Демо оқушы", { exact: true }).click();
  await p.waitForURL("**/dashboard");
  await p.goto("/profile");
  await p.getByLabel("Сынып коды").fill(code);
  await p.getByRole("button", { name: "Қосылу", exact: true }).click();
  await expect(p.getByText("5 А", { exact: true })).toBeVisible();
  await p.goto("/dashboard");
  await p.getByText(/Ботай тесті/).click();
  await p.locator(".steps").getByText("Тест", { exact: false }).click();
  await p.getByRole("button", { name: "Энеолит", exact: true }).click();
  await p.getByText("Нәтижені көру").click();
  await expect(p.getByText("Баға · 100%")).toBeVisible();
  await p.goto("/teacher");
  await expect(p.getByText("Мұғалім тіркелгісімен кіріңіз.")).toBeVisible();
  await p.goto("/login");
  await p.getByRole("button", { name: "Демо мұғалім", exact: true }).click();
  await p.waitForURL("**/teacher");
  await p.goto("/teacher/results");
  await expect(p.getByRole("cell", { name: "100%" })).toBeVisible();
  const download = p.waitForEvent("download");
  await p.getByText("CSV жүктеу").click();
  expect((await download).suggestedFilename()).toContain(".csv");
});
