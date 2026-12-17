import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const menuUrl = new URL("../index.html#menu", import.meta.url).href;
const launchNames = ["玛格丽特披萨", "蘑菇烩饭", "提拉米苏"];
const confirmedNames = ["玛格丽特披萨", "提拉米苏"];
const secondConfirmedName = confirmedNames[1];
const emptyMessage = "暂无已确认的素食菜品。取消勾选可查看全部菜品。";

async function expectMenu(page, names) {
  const menu = page.getByRole("region", { name: /小馆菜单/ });
  await expect(menu.getByRole("link")).toHaveCount(names.length);
  await expect(menu.getByRole("heading", { level: 3 })).toHaveText(names);
  await expect(menu.getByText(`共 ${names.length} 道菜品`, { exact: true })).toBeVisible();
}

test("diners can filter the launch menu to zero dishes and restore all three", async ({ page }) => {
  await page.goto(menuUrl);
  const filter = page.getByRole("checkbox", { name: "只看素食", exact: true });
  const message = page.getByText(emptyMessage, { exact: true });
  await expect(filter).toBeVisible();
  await expect(filter).not.toBeChecked();
  await expectMenu(page, launchNames);
  await expect(message).toBeHidden();

  await filter.check();
  await expectMenu(page, []);
  await expect(message).toBeVisible();
  await expect(filter).toBeVisible();
  await expect(filter).toBeChecked();

  await filter.uncheck();
  await expectMenu(page, launchNames);
  await expect(message).toBeHidden();
});

async function visitMixedMenu(page, url = menuUrl) {
  const catalog = await readFile(new URL("../dishes.js", import.meta.url), "utf8");
  await page.route("**/dishes.js", route => route.fulfill({
    contentType: "text/javascript",
    body: `${catalog}
      dishes[0].vegetarianConfirmed = true;
      delete dishes[1].vegetarianConfirmed;
      dishes[2].vegetarianConfirmed = true;`
  }));
  await page.goto(url);
}

test("confirmed dishes keep their menu order and the count follows the cards", async ({ page }) => {
  await visitMixedMenu(page);
  const filter = page.getByRole("checkbox", { name: "只看素食", exact: true });
  await expectMenu(page, launchNames);
  await filter.check();
  await expectMenu(page, confirmedNames);
  await expect(page.getByText(emptyMessage, { exact: true })).toBeHidden();
  await filter.uncheck();
  await expectMenu(page, launchNames);
});

async function openSecondConfirmedDish(page) {
  await page.getByRole("checkbox", { name: "只看素食" }).check();
  await expectMenu(page, confirmedNames);
  const menu = page.getByRole("region", { name: /小馆菜单/ });
  await menu.getByRole("link").nth(1).press("Enter");
  await expect(page.getByRole("heading", { name: secondConfirmedName, level: 1 })).toBeVisible();
}

async function expectReturnToSecondDish(page) {
  await expect(page.getByRole("checkbox", { name: "只看素食" })).toBeChecked();
  await expectMenu(page, confirmedNames);
  await expect(page.getByRole("link", { name: secondConfirmedName, exact: true })).toBeFocused();
}

test("返回菜单 returns focus to the second dish in the filtered menu", async ({ page }) => {
  await visitMixedMenu(page);
  await openSecondConfirmedDish(page);
  await page.getByRole("link", { name: "返回菜单" }).click();
  await expectReturnToSecondDish(page);
});

for (const entry of ["#menu", "#home", ""]) {
  test(`browser Back returns to the second filtered dish from ${entry || "the landing page"}`, async ({ page }) => {
    await visitMixedMenu(page, new URL("index.html" + entry, menuUrl).href);
    await openSecondConfirmedDish(page);
    await page.goBack();
    await expectReturnToSecondDish(page);
  });
}

test("choosing 小馆首页 from a dish focuses the home heading", async ({ page }) => {
  await visitMixedMenu(page, new URL("#home", menuUrl).href);
  await openSecondConfirmedDish(page);
  await page.getByRole("link", { name: "小馆首页", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Trattoria Oliva", level: 1 })).toBeFocused();
});

test("reloading or starting a fresh visit restores the full menu", async ({ page, context }) => {
  await page.goto(menuUrl);
  const filter = page.getByRole("checkbox", { name: "只看素食", exact: true });
  await filter.check();
  await expectMenu(page, []);
  await page.reload();
  await expect(filter).not.toBeChecked();
  await expectMenu(page, launchNames);
  await expect(page.getByText(emptyMessage, { exact: true })).toBeHidden();

  await filter.check();
  const freshVisit = await context.newPage();
  await freshVisit.goto(menuUrl);
  await expect(freshVisit.getByRole("checkbox", { name: "只看素食", exact: true })).not.toBeChecked();
  await expectMenu(freshVisit, launchNames);
  await expect(freshVisit.getByText(emptyMessage, { exact: true })).toBeHidden();
});
