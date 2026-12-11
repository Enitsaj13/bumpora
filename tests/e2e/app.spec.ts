import { test, expect, type Page } from "@playwright/test";
async function setup(page: Page, { browsePreview = false, week = 11 } = {}) {
  await page.goto("/");
  if (browsePreview) {
    await page.getByRole("button", { name: "Explore preview" }).click();
    await page.getByRole("button", { name: "Next week", exact: true }).click();
    await expect(page.locator("video")).toHaveAttribute(
      "src",
      /week-12-v2\.mp4$/,
    );
    await page.getByRole("button", { name: "Back to preview" }).click();
    await expect(
      page.getByRole("heading", { name: "Week 11", exact: true }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Set up my pregnancy" }).click();
  await page.getByLabel("Completed weeks").fill(String(week));
  await page.getByLabel("Additional days").fill("2");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Your preferred name").fill("Mia");
  await page.getByLabel("Baby’s nickname").fill("Bean");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Begin our journey" }).click();
  await expect(page.getByText("+ 2 days")).toBeVisible();
}
async function selectWeek(page: Page, week: number) {
  await page.getByRole("button", { name: "All weeks", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "All weeks", exact: true });
  await dialog
    .getByRole("button", { name: new RegExp(`^Week ${week}(,|$)`) })
    .click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("heading", { name: `Week ${week}`, exact: true }),
  ).toBeVisible();
}

function nav(page: any, name: string) {
  return page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .isVisible()
    .then((visible: boolean) =>
      visible
        ? page
            .getByRole("navigation", { name: "Main navigation", exact: true })
            .getByRole("link", { name, exact: true })
            .click()
        : page
            .getByRole("navigation", { name: "Mobile navigation", exact: true })
            .getByRole("link", { name, exact: true })
            .click(),
    );
}
test("keeps onboarding centered and scrollable when the visible viewport shrinks", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await page.getByRole("button", { name: "Set up my pregnancy" }).click();
  const dialog = page.getByRole("dialog", { name: "Your journey starts here" });
  await expect(dialog).toBeVisible();

  // Toolbar or keyboard changes can shrink and offset the visual viewport.
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperties(viewport, {
      height: { value: 340 },
      offsetTop: { value: 90 },
    });
    viewport.dispatchEvent(new Event("resize"));
  });

  const panel = dialog.locator(".modal-panel");
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();
      return box && Math.round(box.y + box.height / 2);
    })
    .toBe(260);
  expect(
    await panel.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      return element.scrollTop;
    }),
  ).toBeGreaterThan(0);
  const next = dialog.getByRole("button", { name: "Continue", exact: true });
  await expect(next).toBeInViewport();
  await next.click();
  await expect(dialog.getByLabel("Your preferred name")).toBeVisible();
});

test("onboards, persists pregnancy, explores weeks, and renders without overflow", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const morning = new Date();
  morning.setHours(8, 0, 0, 0);
  await page.clock.setFixedTime(morning);
  await setup(page, { browsePreview: true });
  await expect(
    page.getByRole("heading", { name: "Good morning, Mia", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Your week 11, narrated")).toBeVisible();
  await expect(page.locator("video")).toHaveAttribute(
    "src",
    /week-11-v2\.mp4$/,
  );
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.locator("video")).toHaveAttribute(
    "src",
    /week-12-v2\.mp4$/,
  );
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.locator("video")).toHaveAttribute(
    "src",
    /week-13-v2\.mp4$/,
  );
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.locator("video")).toHaveAttribute("src", /week-14\.mp4$/);
  await expect(page.getByText("Browsing weeks", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to Week 11" }).click();
  await expect(
    page.getByLabel("All changes saved", { exact: true }),
  ).toBeVisible();
  for (const [hour, greeting] of [
    [12, "Good afternoon"],
    [18, "Good evening"],
  ] as const) {
    const time = new Date(morning);
    time.setHours(hour);
    await page.clock.setFixedTime(time);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: `${greeting}, Mia`, exact: true }),
    ).toBeVisible();
    await expect(page.getByText("+ 2 days")).toBeVisible();
  }
  await page
    .getByRole("button", { name: "Explore in 3D", exact: true })
    .click();
  const canvas = page
    .getByRole("img", { name: /Week 11 3D illustration/ })
    .locator("canvas");
  await expect(canvas).toHaveAttribute("data-engine", /three\.js/i);
  await expect
    .poll(() =>
      canvas.evaluate((element) => {
        const viewport = element.closest(".scene-viewport")!;
        return (
          element.clientWidth === viewport.clientWidth &&
          element.clientHeight === viewport.clientHeight &&
          element.clientHeight >= 280
        );
      }),
    )
    .toBe(true);
  await expect(
    page.getByText("Reference specimen from about 10 weeks of pregnancy"),
  ).toBeVisible();
  const faceView = page.getByRole("button", { name: "Face", exact: true });
  await faceView.click();
  await expect(faceView).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Full view", exact: true }).click();
  await page.getByRole("button", { name: "Toggle automatic rotation" }).click();
  await expect(
    page.getByRole("button", { name: "Toggle automatic rotation" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await page.getByRole("button", { name: "Expand 3D view" }).click();
  await page.getByRole("button", { name: "Close expanded view" }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Weekly film", exact: true }).click();
  if (info.project.name === "mobile") {
    const banner = page.getByRole("banner");
    await page.evaluate(() => window.scrollTo(0, 450));
    await expect(banner).toHaveAttribute("data-compact", "true");
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Today", exact: true })
      .click();
    await expect(banner).not.toHaveAttribute("data-compact", "true");
  }
  await page.screenshot({
    path: `tests/screenshots/today-${info.project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("covers all 40 weeks and keeps 3D active across stages", async ({
  page,
}, info) => {
  await setup(page, { week: 24 });
  const allWeeks = page.getByRole("button", { name: "All weeks", exact: true });
  const weekPicker = page.getByRole("dialog", {
    name: "All weeks",
    exact: true,
  });
  await allWeeks.click();
  await expect(weekPicker.getByRole("heading", { level: 3 })).toHaveCount(3);
  await expect(
    weekPicker.getByRole("button", { name: /^Week \d+/ }),
  ).toHaveCount(40);
  const current = weekPicker.getByRole("button", {
    name: "Week 24, current pregnancy week",
  });
  await expect(current).toHaveAttribute("aria-pressed", "true");
  await expect(current).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(weekPicker).toBeHidden();
  await expect(allWeeks).toBeFocused();
  await expect(page.locator("video")).toHaveAttribute("src", /week-24\.mp4$/);
  for (const week of [3, 42]) {
    await selectWeek(page, week);
    await expect(page.locator("video")).toHaveAttribute(
      "src",
      `/media/development/week-${week}.mp4`,
    );
    await page
      .getByRole("button", { name: `Play week ${week} video`, exact: true })
      .click();
    await expect
      .poll(() =>
        page
          .locator("video")
          .evaluate((video: HTMLVideoElement) => video.currentTime),
      )
      .toBeGreaterThan(0);
  }
  await expect(
    page.getByRole("button", { name: "Next week", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText("THIRD TRIMESTER", { exact: false }),
  ).toBeVisible();

  const illustration = page.getByRole("button", {
    name: "Explore in 3D",
    exact: true,
  });
  await illustration.click();
  const stageScene = page.getByRole("img", {
    name: /Week 42 3D illustration: Near term/,
  });
  await expect(stageScene.locator("canvas")).toBeVisible();
  for (const [week, label] of [
    [3, "Early cell division"],
    [4, "Implantation stage"],
    [5, "Three early cell layers"],
    [6, "Early curved embryo"],
    [9, "Developing limbs and face"],
    [11, "Carnegie stage 23"],
    [15, "Early second trimester"],
    [24, "Mid-pregnancy growth"],
    [32, "Third trimester growth"],
    [42, "Near term"],
  ] as const) {
    await selectWeek(page, week);
    await expect(illustration).toHaveAttribute("aria-pressed", "true");
    const model = page.getByRole("img", {
      name: new RegExp(`Week ${week} 3D illustration: ${label}`),
    });
    await expect(model.locator("canvas")).toBeVisible();
    if (info.project.name === "desktop" && [3, 24, 42].includes(week)) {
      await page
        .locator(".baby-scene")
        .screenshot({ path: `tests/screenshots/3d-week-${week}.png` });
    }
  }
  await page.getByRole("button", { name: "Weekly film", exact: true }).click();
  await expect(page.locator("video")).toHaveAttribute("src", /week-42\.mp4$/);
});
test("saves appointments, health check-ins, memories, and private partner flags", async ({
  page,
}, info) => {
  await setup(page);
  await nav(page, "Planner");
  await page
    .getByRole("button", { name: "Add appointment", exact: true })
    .click();
  await page.getByLabel("Title", { exact: true }).fill("Our first scan");
  await page.getByLabel("Date", { exact: true }).fill("2027-01-03");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Our first scan")).toBeVisible();
  const calendar = page.getByRole("group", {
    name: "Filter appointments by date",
  });
  await calendar.getByRole("button", { name: /January 2, 2027/ }).click();
  await expect(page.getByText("Our first scan")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Add appointment", exact: true })
    .click();
  await expect(page.getByLabel("Date", { exact: true })).toHaveValue(
    "2027-01-02",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await calendar
    .getByRole("button", { name: /January 3, 2027, has appointments/ })
    .click();
  await expect(page.getByText("Our first scan")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  expect((await downloadPromise).suggestedFilename()).toBe(
    "bumpora-appointments.ics",
  );
  await nav(page, "Health");
  await page.getByRole("button", { name: "Good", exact: true }).click();
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await expect(page.locator(".water-total")).toContainText("250");
  await page.getByText("Care reminders", { exact: true }).click();
  await page.getByRole("button", { name: "Add a care reminder" }).click();
  await page
    .getByLabel("Medicine or vitamin name")
    .fill("Provider-entered vitamin");
  await page
    .getByLabel("Exact dose & instructions from your provider")
    .fill("Use the written instructions on my prescription.");
  await page.getByLabel("These instructions were given").check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page
    .getByRole("button", { name: "Mark Provider-entered vitamin taken today" })
    .click();
  await nav(page, "Journey");
  await page
    .getByRole("button", { name: "Write a memory", exact: true })
    .click();
  await page.getByLabel("Give this moment a title").fill("Hello, Bean");
  await page.getByLabel("Tell your story").fill("We cannot wait to meet you.");
  await page.getByRole("button", { name: "Save this memory" }).click();
  await expect(
    page.getByRole("heading", { name: "Hello, Bean" }),
  ).toBeVisible();
  await expect(page.getByLabel("Only you")).not.toBeChecked();
  await page.getByLabel("Only you").check();
  await expect(
    page.getByLabel("All changes saved", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Marked for partner")).toBeChecked();
  await nav(page, "Together");
  await page
    .getByRole("button", { name: "Add partner task", exact: true })
    .click();
  await expect(
    page.getByRole("combobox", { name: "List", exact: true }),
  ).toHaveValue("Partner");
  await page
    .getByLabel("Title", { exact: true })
    .fill("Gather the scan paperwork");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Gather the scan paperwork")).toBeVisible();
  await expect(
    page.getByText("Nothing is sent to another device.", { exact: false }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `tests/screenshots/together-${info.project.name}.png`,
    fullPage: true,
  });
});
test("reopens offline with persisted records and plays saved weekly videos", async ({
  page,
  context,
}) => {
  await setup(page);
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (!registration.active) throw new Error("Service worker not active");
  });
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await page
    .getByRole("button", { name: "Save video offline", exact: true })
    .click();
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to Week 11" }).click();
  await context.setOffline(true);
  await expect(
    page.getByLabel("All changes saved", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("+ 2 days")).toBeVisible();
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const mascot = await fetch("/art/sprout.webp");
      if (!mascot.ok) throw new Error("Mascot art was not cached");
      const model = await fetch("/media/anatomy/carnegie-stage-23.glb");
      const magic = new TextDecoder().decode(
        (await model.arrayBuffer()).slice(0, 4),
      );
      if (!model.ok || magic !== "glTF")
        throw new Error("Anatomy model was not cached");
      const response = await fetch("/media/development/week-11-v2.jpg");
      return response.headers.get("Content-Type");
    }),
  ).toContain("image/jpeg");
  await page
    .getByRole("button", { name: "Play week 11 video", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((video: HTMLVideoElement) => video.currentTime),
    )
    .toBeGreaterThan(0);
  const range = await page.evaluate(async () => {
    const response = await fetch("/media/development/week-11-v2.mp4", {
      headers: { Range: "bytes=0-99" },
    });
    return {
      status: response.status,
      size: (await response.arrayBuffer()).byteLength,
    };
  });
  expect(range).toEqual({ status: 206, size: 100 });
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Play week 12 video", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((video: HTMLVideoElement) => video.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Next week", exact: true }).click();
  await expect(page.getByText("Saved offline", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Play week 13 video", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((video: HTMLVideoElement) => video.currentTime),
    )
    .toBeGreaterThan(0);
  await page
    .getByRole("button", { name: "Explore in 3D", exact: true })
    .click();
  await expect(page.locator("canvas")).toBeVisible();
  await selectWeek(page, 42);
  await expect(
    page
      .getByRole("img", { name: /Week 42 3D illustration: Near term/ })
      .locator("canvas"),
  ).toBeVisible();
  await nav(page, "Health");
  await page.getByRole("button", { name: "Good", exact: true }).click();
  await expect(
    page.getByLabel("All changes saved", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Good", exact: true }),
  ).toHaveClass(/active/);
  await context.setOffline(false);
});

test("exports, deletes and restores encrypted records and a private attachment", async ({
  page,
}) => {
  await setup(page);
  await nav(page, "Journey");
  await page
    .getByRole("button", { name: "Write a memory", exact: true })
    .click();
  await page
    .getByLabel("Give this moment a title")
    .fill("A memory worth keeping");
  await page.getByLabel("Tell your story").fill("Our story stays with us.");
  await page.getByRole("button", { name: "Save this memory" }).click();
  await page
    .getByRole("button", { name: "Photos & documents", exact: true })
    .click();
  await page.locator("input[type=file]").setInputFiles({
    name: "scan.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jC1sAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(page.getByAltText("scan.png")).toBeVisible();
  const openSettings = () =>
    page
      .getByRole("banner")
      .getByRole("button", { name: "Your space & settings", exact: true })
      .click();
  await openSettings();
  await page.getByRole("button", { name: "Back up", exact: true }).click();
  await page
    .getByLabel("Backup password", { exact: true })
    .fill("our little family backup");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save encrypted backup" }).click();
  const backup = await downloading;
  const backupPath = await backup.path();
  expect(backupPath).toBeTruthy();
  await expect(
    page.getByText("Your encrypted backup is ready.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page.getByRole("button", { name: "Delete all device data" }).click();
  await openSettings();
  await page.getByRole("button", { name: "Restore", exact: true }).click();
  await page.getByLabel("Encrypted backup file").setInputFiles(backupPath!);
  await page
    .getByLabel("Backup password", { exact: true })
    .fill("our little family backup");
  await page.getByRole("button", { name: "Unlock backup" }).click();
  await expect(
    page.getByRole("heading", { name: "Ready to restore" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Replace device data & restore" })
    .click();
  await expect(
    page.getByText("Your backup has been restored on this device."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(
    page.getByLabel("All changes saved", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Memories", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "A memory worth keeping" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Photos & documents", exact: true })
    .click();
  await expect(page.getByAltText("scan.png")).toBeVisible();
});
