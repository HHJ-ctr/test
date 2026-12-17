import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const menuUrl = new URL("../index.html#menu", import.meta.url).href;
const launchNames = ["玛格丽特披萨", "蘑菇烩饭", "提拉米苏"];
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

test("confirmed dishes keep their menu order and the count follows the cards", async ({ page }) => {
  const catalog = await readFile(new URL("../dishes.js", import.meta.url), "utf8");
  await page.route("**/dishes.js", route => route.fulfill({
    contentType: "text/javascript",
    body: `${catalog}
      dishes[0].vegetarianConfirmed = true;
      delete dishes[1].vegetarianConfirmed;
      dishes[2].vegetarianConfirmed = true;`
  }));
  await page.goto(menuUrl);
  const filter = page.getByRole("checkbox", { name: "只看素食", exact: true });
  await expectMenu(page, launchNames);
  await filter.check();
  await expectMenu(page, ["玛格丽特披萨", "提拉米苏"]);
  await expect(page.getByText(emptyMessage, { exact: true })).toBeHidden();
  await filter.uncheck();
  await expectMenu(page, launchNames);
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
