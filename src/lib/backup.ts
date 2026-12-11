import { z } from "zod";
import {
  dataSchema,
  db,
  flushWrites,
  type AppData,
  type Attachment,
} from "./store";
const encode = (bytes: Uint8Array) => {
  let out = "";
  for (let i = 0; i < bytes.length; i += 8192)
    out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(out);
};
const decode = (value: string) =>
  Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
async function keyFor(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export async function exportBackup(data: AppData, password: string) {
  if (password.length < 10)
    throw new Error("Use a backup password of at least 10 characters.");
  await flushWrites();
  const attachments = await db.attachments.toArray();
  const files = await Promise.all(
    attachments.map(async ({ blob, ...file }) => ({
      ...file,
      data: encode(new Uint8Array(await blob.arrayBuffer())),
    })),
  );
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFor(password, salt);
  const payload = new TextEncoder().encode(
    JSON.stringify({ version: 1, data, files }),
  );
  if (payload.length > 74 * 1024 * 1024) {
    throw new Error(
      "This collection exceeds the 100 MB backup limit. Save your original files separately and reduce attachments before exporting.",
    );
  }
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    payload,
  );
  download(
    new Blob(
      [
        JSON.stringify({
          version: 1,
          salt: encode(salt),
          iv: encode(iv),
          ciphertext: encode(new Uint8Array(encrypted)),
        }),
      ],
      { type: "application/json" },
    ),
    "bumpora-encrypted-backup.json",
  );
}
const fileSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  date: z.string(),
  data: z.string(),
});
export async function readBackup(
  file: File,
  password: string,
): Promise<{ data: AppData; files: Attachment[] }> {
  if (file.size > 100 * 1024 * 1024)
    throw new Error("This backup exceeds the 100 MB import limit.");
  try {
    const envelope = z
      .object({
        version: z.literal(1),
        salt: z.string(),
        iv: z.string(),
        ciphertext: z.string(),
      })
      .parse(JSON.parse(await file.text()));
    const salt = decode(envelope.salt),
      iv = decode(envelope.iv);
    if (salt.length !== 16 || iv.length !== 12) throw new Error();
    const key = await keyFor(password, salt);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      decode(envelope.ciphertext),
    );
    const payload = z
      .object({
        version: z.literal(1),
        data: dataSchema,
        files: z.array(fileSchema).max(5000),
      })
      .parse(JSON.parse(new TextDecoder().decode(decrypted)));
    return {
      data: payload.data,
      files: payload.files.map(({ data, ...metadata }) => ({
        ...metadata,
        blob: new Blob([decode(data)], { type: metadata.type }),
      })),
    };
  } catch {
    throw new Error(
      "Could not unlock this backup. Check the password and choose a valid Bumpora backup.",
    );
  }
}
