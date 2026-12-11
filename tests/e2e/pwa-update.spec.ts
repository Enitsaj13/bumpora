import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer, request } from "node:http";
import { expect, test } from "@playwright/test";

test("applies a new version automatically after onboarding closes", async ({
  page,
  baseURL,
}) => {
  const worker = await readFile("dist/sw.js", "utf8");
  let version = 1;
  const server = createServer((incoming, response) => {
    const url = new URL(incoming.url ?? "/", baseURL);
    if (url.pathname === "/sw.js") {
      response.writeHead(200, {
        "Content-Type": "application/javascript",
        "Cache-Control": "no-store",
      });
      response.end(`${worker}\n// Deployment ${version}\n`);
      return;
    }
    const upstream = request(url, { headers: incoming.headers }, (result) => {
      response.writeHead(result.statusCode ?? 502, result.headers);
      result.pipe(response);
    });
    upstream.on("error", () => {
      response.writeHead(502).end();
    });
    upstream.end();
  }).listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Update test server has no port");
    }
    await page.addInitScript(() => {
      const loads = Number(sessionStorage.getItem("test-page-loads"));
      sessionStorage.setItem("test-page-loads", String(loads + 1));
    });
    await page.goto(`http://127.0.0.1:${address.port}/`);
    await page.waitForFunction(() =>
      Boolean(navigator.serviceWorker.controller),
    );
    await page.getByRole("button", { name: "Set up my pregnancy" }).click();
    const dialog = page.getByRole("dialog", {
      name: "Your journey starts here",
    });
    const weeks = dialog.getByLabel("Completed weeks");
    await weeks.fill("12");

    version = 2;
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.waitForFunction(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      return Boolean(registration?.waiting);
    });
    // Give the updater time to attempt activation while the draft is open.
    await page.waitForTimeout(1_000);
    await expect(weeks).toHaveValue("12");
    await expect(page.getByRole("button", { name: "Update app" })).toHaveCount(
      0,
    );

    await dialog.getByRole("button", { name: "Close dialog" }).click();
    await page.waitForFunction(
      () => sessionStorage.getItem("test-page-loads") === "2",
    );
    await expect(
      page.getByRole("button", { name: "Set up my pregnancy" }),
    ).toBeVisible();
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
