import { beforeEach, describe, it, expect, vi } from "vitest";
import { db, initialData } from "./store";
import { exportBackup, readBackup } from "./backup";
let saved: Blob;
beforeEach(async () => {
  await db.attachments.clear();
  vi.stubGlobal("document", {
    createElement: () => ({
      click: vi.fn(),
      set href(_v: string) {},
      set download(_v: string) {},
    }),
  });
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    saved = blob as Blob;
    return "blob:test";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
});
describe("Encrypted backups", () => {
  it("round trips records and attachment bytes, without cleartext in export", async () => {
    const data = {
      ...structuredClone(initialData),
      journals: [
        {
          id: "test-1",
          date: "2026-12-11",
          title: "A tiny secret",
          body: "Our first scan",
          shared: false,
        },
      ],
    };
    await db.attachments.add({
      id: "photo-1",
      name: "scan.png",
      date: "2026-12-11",
      type: "image/png",
      blob: new Blob(["original image bytes"], { type: "image/png" }),
    });
    await exportBackup(data, "this is a strong password");
    expect(await saved.text()).not.toContain("A tiny secret");
    const restored = await readBackup(
      new File([saved], "backup.json"),
      "this is a strong password",
    );
    expect(restored.data).toEqual(data);
    expect(await restored.files[0].blob.text()).toBe("original image bytes");
  });
  it("rejects wrong passwords and changed ciphertext", async () => {
    await exportBackup(initialData, "this is a strong password");
    await expect(
      readBackup(new File([saved], "backup.json"), "wrong password"),
    ).rejects.toThrow("Could not unlock");
    const envelope = JSON.parse(await saved.text());
    const ciphertext = atob(envelope.ciphertext);
    envelope.ciphertext = btoa(
      String.fromCharCode(ciphertext.charCodeAt(0) ^ 1) + ciphertext.slice(1),
    );
    await expect(
      readBackup(
        new File([JSON.stringify(envelope)], "backup.json"),
        "this is a strong password",
      ),
    ).rejects.toThrow("Could not unlock");
  });
  it("rejects weak backup passwords and invalid files", async () => {
    await expect(exportBackup(initialData, "short")).rejects.toThrow(
      "at least 10",
    );
    await expect(
      readBackup(new File(["not a backup"], "backup.json"), "password"),
    ).rejects.toThrow("Could not unlock");
  });
});
