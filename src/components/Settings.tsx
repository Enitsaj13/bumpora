import { useEffect, useState, type FormEvent } from "react";
import {
  Download,
  Upload,
  ShieldCheck,
  Smartphone,
  LockKeyhole,
  Trash2,
  Check,
  ExternalLink,
  Database,
} from "lucide-react";
import { Modal } from "./Modal";
import {
  db,
  initialData,
  useApp,
  type AppData,
  type Attachment,
  flushWrites,
} from "../lib/store";
import { exportBackup, readBackup } from "../lib/backup";
import { dateKey } from "../lib/pregnancy";
export default function Settings({
  onClose,
  onEdit,
}: {
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data, update, replace } = useApp();
  const [tab, setTab] = useState<"main" | "export" | "import" | "delete">(
      "main",
    ),
    [password, setPassword] = useState(""),
    [file, setFile] = useState<File | null>(null),
    [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [storage, setStorage] = useState<StorageEstimate | null>(null),
    [persistent, setPersistent] = useState(false),
    [restore, setRestore] = useState<{
      data: AppData;
      files: Attachment[];
    } | null>(null);
  useEffect(() => {
    navigator.storage?.estimate?.().then(setStorage);
    navigator.storage?.persisted?.().then(setPersistent);
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      if (tab === "export") {
        await exportBackup(data, password);
        update((d) => ({ ...d, lastBackup: dateKey() }));
        setStatus(
          "Your encrypted backup is ready. Save it in Files and keep the password somewhere safe.",
        );
      }
      if (tab === "import") {
        if (!file) throw new Error("Choose an encrypted Bumpora backup.");
        setRestore(await readBackup(file, password));
      }
      if (tab === "delete") {
        if (password !== "DELETE") throw new Error("Type DELETE to confirm.");
        await flushWrites();
        await db.transaction("rw", db.settings, db.attachments, async () => {
          await db.attachments.clear();
          await db.settings.put({
            key: "data",
            value: structuredClone(initialData),
          });
        });
        await replace(structuredClone(initialData));
        onClose();
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function confirmRestore() {
    if (!restore) return;
    setBusy(true);
    try {
      await flushWrites();
      await db.transaction("rw", db.settings, db.attachments, async () => {
        await db.attachments.clear();
        await db.attachments.bulkPut(restore.files);
        await db.settings.put({ key: "data", value: restore.data });
      });
      await replace(restore.data);
      setRestore(null);
      setStatus("Your backup has been restored on this device.");
    } catch {
      setError(
        "The backup could not be restored. Your previous data has been kept if the transaction failed.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title="Your space & settings"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <div className="settings-tabs tabs">
        {(["main", "export", "import", "delete"] as const).map((t) => (
          <button
            disabled={busy}
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => {
              setTab(t);
              setPassword("");
              setError("");
              setStatus("");
              setRestore(null);
            }}
          >
            {t === "main"
              ? "Your space"
              : t === "export"
                ? "Back up"
                : t === "import"
                  ? "Restore"
                  : "Delete"}
          </button>
        ))}
      </div>
      {tab === "main" ? (
        <>
          <div className="privacy-card">
            <ShieldCheck size={25} />
            <div>
              <b>Private. By design.</b>
              <p>
                Your records stay in this browser on this device. No login, ads,
                analytics, or partner transmission. Device storage is not
                encrypted at rest by Bumpora; protect your phone with its
                passcode. Backup files are encrypted.
              </p>
            </div>
          </div>
          <button className="action-row" onClick={onEdit}>
            <span className="soft-icon peach">
              <Smartphone size={20} />
            </span>
            <span>
              <b>
                {data.profile
                  ? "Your pregnancy details"
                  : "Set up your pregnancy"}
              </b>
              <small>
                {data.profile?.dueDate
                  ? `Estimated due date: ${data.profile.dueDate}`
                  : "Personalize your week, name and units"}
              </small>
            </span>
            <ExternalLink size={16} />
          </button>
          <div className="storage-info">
            <Database size={19} />
            <div>
              <b>Device storage</b>
              <p>
                {storage
                  ? `${((storage.usage || 0) / 1024 / 1024).toFixed(1)} MB used · ${((storage.quota || 0) / 1024 / 1024 / 1024).toFixed(1)} GB available quota`
                  : "Storage estimate unavailable"}
              </p>
              <small>
                {persistent
                  ? "Persistent storage granted"
                  : "Browser storage may be cleared. Back up regularly."}
              </small>
            </div>
          </div>
          <button
            className="button secondary full"
            onClick={async () => {
              try {
                const granted = await navigator.storage?.persist?.();
                setPersistent(!!granted);
                setStatus(
                  granted
                    ? "Persistent storage enabled. Backups are still recommended."
                    : "This browser decides whether to keep storage. Continue saving regular backups.",
                );
              } catch {
                setStatus(
                  "Persistent storage is not available in this browser.",
                );
              }
            }}
          >
            Request persistent storage
          </button>
          <h4>Make it feel like home</h4>
          <p className="muted">
            On iPhone, open Bumpora in Safari, tap Share, then “Add to Home
            Screen”. The first visit needs a connection. The app, weekly text
            and illustration are cached after loading. A video marked “Saved
            offline” is also available without a connection.
          </p>
          <p className="field-note">
            Browser narration may need an online voice. Background
            notifications, PIN locking, Filipino, licensed GLB models and
            partner pairing are planned. Keep medical files backed up
            separately.
          </p>
          <p className="field-note">
            Information supports your pregnancy organization and does not
            replace professional prenatal care. Content is not yet clinically
            reviewed.
          </p>
        </>
      ) : (
        <form onSubmit={submit}>
          {tab === "export" && (
            <>
              <div className="privacy-card">
                <LockKeyhole size={23} />
                <div>
                  <b>Keep your story safe</b>
                  <p>
                    AES-GCM encryption protects your records, photos and
                    documents. Your password cannot be recovered. Save a copy
                    outside this browser.
                  </p>
                </div>
              </div>
              <label>
                Backup password
                <input
                  type="password"
                  minLength={10}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 10 characters"
                />
              </label>
              <p className="field-note">
                Last backup: {data.lastBackup || "Not yet saved"}. Large photo
                collections may take a moment.
              </p>
            </>
          )}
          {tab === "import" && !restore && (
            <>
              <p className="muted">
                Unlock your backup to review its contents before replacing
                records on this device. Imports are limited to 100 MB.
              </p>
              <label>
                Encrypted backup file
                <input
                  type="file"
                  accept=".json,application/json"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
              <label>
                Backup password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                />
              </label>
            </>
          )}
          {tab === "import" && restore && (
            <div className="restore-preview">
              <h3>Ready to restore</h3>
              <p>
                {restore.data.journals.length} memories ·{" "}
                {restore.data.appointments.length} appointments ·{" "}
                {restore.data.logs.length} health logs · {restore.files.length}{" "}
                files
              </p>
              <p className="form-error">
                Restoring replaces all records and files currently on this
                device. Save a backup first if you need to keep them.
              </p>
              <button
                type="button"
                disabled={busy}
                className="button"
                onClick={confirmRestore}
              >
                Replace device data & restore
              </button>
            </div>
          )}
          {tab === "delete" && (
            <>
              <div className="notice danger">
                <Trash2 size={22} />
                <p>
                  This permanently removes all personal records, photos and
                  documents from this browser. Export a backup first if you want
                  to keep them. Other devices and downloaded backups are
                  unaffected.
                </p>
              </div>
              <label>
                Type DELETE to confirm
                <input
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                />
              </label>
            </>
          )}
          {!restore && (
            <div className="modal-actions">
              <button
                className={`button ${tab === "delete" ? "danger-button" : ""}`}
                disabled={busy}
              >
                {busy ? (
                  "Please wait…"
                ) : tab === "export" ? (
                  <>
                    <Download size={16} /> Save encrypted backup
                  </>
                ) : tab === "import" ? (
                  <>
                    <Upload size={16} /> Unlock backup
                  </>
                ) : (
                  "Delete all device data"
                )}
              </button>
            </div>
          )}
        </form>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {status && (
        <p className="success-note" role="status">
          <Check size={16} />
          {status}
        </p>
      )}
    </Modal>
  );
}
