import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("core pages expose accessible names, roles and readable contrast", async ({
  page,
}, info) => {
  const violations: any[] = [];
  for (const path of [
    "/",
    "/preview",
    "/week-picker",
    "/health",
    "/journey",
    "/planner",
    "/together",
  ]) {
    if (path === "/preview") {
      await page.getByRole("button", { name: "Explore preview" }).click();
    } else if (path === "/week-picker") {
      await page
        .getByRole("button", { name: "All weeks", exact: true })
        .click();
      await expect(
        page.getByRole("dialog", { name: "All weeks" }),
      ).toBeVisible();
    } else {
      await page.goto(path);
    }
    await expect(page.locator("h1")).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    violations.push(
      ...result.violations.map((v) => ({
        path,
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    );
  }
  await info.attach("accessibility.json", {
    body: JSON.stringify(violations, null, 2),
    contentType: "application/json",
  });
  expect(violations).toEqual([]);
});
