import weeklyAnimations from "./weekly-animations.json" with { type: "json" };

export type DevelopmentVideo = {
  week: number;
  src: string;
  poster: string;
  source: string;
};

export const developmentVideoCache = "bumpora-development-videos-v1";
export const developmentVideoCredits = "/media/development/credits.html";

export const firstVideoWeek = 3;
export const lastVideoWeek = 42;

function educationSource(week: number) {
  const base =
    "https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/";
  if (week <= 12) return base + "prenatal-care/art-20045302";
  if (week <= 27) return base + "fetal-development/art-20046151";
  if (week <= 40) return base + "fetal-development/art-20045997";
  return base + "overdue-pregnancy/art-20048287";
}

export const animationGuides = new Map(
  weeklyAnimations.map((entry) => {
    const source = educationSource(entry.week);
    return [
      entry.week,
      {
        ...entry,
        source,
        script: [`Welcome to week ${entry.week}.`, entry.description],
      },
    ] as const;
  }),
);

export const developmentVideos = new Map<number, DevelopmentVideo>(
  weeklyAnimations.map(({ week, revision }) => {
    // A revised filename prevents an old offline video from being reused.
    const base = `/media/development/week-${week}${revision ? `-v${revision}` : ""}`;
    return [
      week,
      {
        week,
        src: `${base}.mp4`,
        poster: `${base}.jpg`,
        source: educationSource(week),
      },
    ];
  }),
);

const pendingDownloads = new Map<string, Promise<void>>();

export function canSaveDevelopmentVideo() {
  return (
    import.meta.env.PROD && "caches" in window && "serviceWorker" in navigator
  );
}

export async function isDevelopmentVideoSaved(video: DevelopmentVideo) {
  if (!canSaveDevelopmentVideo()) return false;
  const cache = await caches.open(developmentVideoCache);
  return (await cache.match(video.src)) !== undefined;
}

export function saveDevelopmentVideo(video: DevelopmentVideo): Promise<void> {
  const pending = pendingDownloads.get(video.src);
  if (pending) return pending;

  const download = (async () => {
    const cache = await caches.open(developmentVideoCache);
    if (await cache.match(video.src)) return;

    // Streaming requests can return only part of the file. Cache a full response explicitly.
    const response = await fetch(video.src);
    if (
      response.status !== 200 ||
      !response.headers.get("Content-Type")?.includes("video/mp4")
    ) {
      throw new Error("The full video is unavailable.");
    }
    await cache.put(video.src, response);
  })().finally(() => pendingDownloads.delete(video.src));

  pendingDownloads.set(video.src, download);
  return download;
}
