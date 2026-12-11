import Dexie, { type Table } from "dexie";
import { create } from "zustand";
import { z } from "zod";
import { dateKey } from "./pregnancy";
import { parseISO, isValid } from "date-fns";
const id = z.string().regex(/^[a-zA-Z0-9-]{1,100}$/),
  text = z.string().max(20000),
  date = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((v) => isValid(parseISO(v)), "Invalid date");
export const profileSchema = z.object({
  name: text,
  nickname: text,
  dueDate: date,
  units: z.enum(["metric", "imperial"]),
  multiples: z.boolean(),
  createdAt: date,
});
export const dataSchema = z.object({
  profile: profileSchema.nullable(),
  appointments: z
    .array(
      z.object({
        id,
        title: text,
        date,
        time: z.string().regex(/^\d{2}:\d{2}$/),
        location: text,
        notes: text,
        shared: z.boolean(),
      }),
    )
    .max(5000),
  tasks: z
    .array(
      z.object({
        id,
        title: text,
        done: z.boolean(),
        category: z.enum(["Preparation", "Hospital bag", "Partner"]),
        shared: z.boolean(),
      }),
    )
    .max(10000),
  journals: z
    .array(z.object({ id, date, title: text, body: text, shared: z.boolean() }))
    .max(10000),
  logs: z
    .array(
      z.object({
        id,
        date,
        kind: z.enum(["Mood", "Symptom", "Sleep", "Hydration"]),
        value: text,
      }),
    )
    .max(30000),
  medicines: z
    .array(
      z.object({
        id,
        name: text,
        instructions: text,
        time: z.string(),
        takenOn: z.array(date),
      }),
    )
    .max(1000),
  questions: z
    .array(z.object({ id, text, done: z.boolean(), shared: z.boolean() }))
    .max(5000),
  contacts: z.array(z.object({ id, name: text, phone: text })).max(1000),
  preferences: z.record(z.string(), z.boolean()),
  lastBackup: date.nullable(),
});
export type AppData = z.infer<typeof dataSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Attachment = {
  id: string;
  name: string;
  type: string;
  date: string;
  blob: Blob;
};
class BumporaDB extends Dexie {
  settings!: Table<{ key: string; value: AppData }>;
  attachments!: Table<Attachment>;
  constructor() {
    super("bumpora");
    this.version(1).stores({ settings: "key", attachments: "id,date" });
  }
}
export const db = new BumporaDB();
export const initialData: AppData = {
  profile: null,
  appointments: [],
  tasks: [],
  journals: [],
  logs: [],
  medicines: [],
  questions: [],
  contacts: [],
  preferences: {
    weekly: true,
    appointments: true,
    journal: false,
    partner: false,
  },
  lastBackup: null,
};
let writes = Promise.resolve();
export function flushWrites() {
  return writes;
}
export const useApp = create<{
  data: AppData;
  ready: boolean;
  pending: number;
  error: string;
  update: (fn: (data: AppData) => AppData) => void;
  hydrate: () => Promise<void>;
  replace: (data: AppData) => Promise<void>;
}>((set, get) => ({
  data: initialData,
  ready: false,
  pending: 0,
  error: "",
  update(fn) {
    const data = fn(get().data);
    set({ data, pending: get().pending + 1 });
    writes = writes
      .then(() => db.settings.put({ key: "data", value: data }))
      .then(() => {
        set({ error: "" });
      })
      .catch(() => {
        set({
          error:
            "Your latest changes could not be saved. Storage may be full. Export a backup before closing.",
        });
      })
      .finally(() =>
        set((state) => ({ pending: Math.max(0, state.pending - 1) })),
      );
  },
  async hydrate() {
    try {
      const record = await db.settings.get("data");
      set({
        data: record
          ? dataSchema.parse(record.value)
          : structuredClone(initialData),
        ready: true,
      });
    } catch {
      set({
        ready: true,
        error:
          "Device storage is unavailable. Changes may not survive closing this tab.",
      });
    }
  },
  async replace(data) {
    await flushWrites();
    await db.settings.put({ key: "data", value: data });
    set({ data });
  },
}));
export const uid = () => crypto.randomUUID();
export const todayLogs = (data: AppData, kind: string) =>
  data.logs.filter((l) => l.date === dateKey() && l.kind === kind);
