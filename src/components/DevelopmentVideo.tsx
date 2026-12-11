import { useEffect, useRef, useState } from "react";
import { Check, Download, Play } from "lucide-react";
import {
  canSaveDevelopmentVideo,
  developmentVideoCredits,
  isDevelopmentVideoSaved,
  saveDevelopmentVideo,
  type DevelopmentVideo as Video,
} from "../lib/development-video";

export function DevelopmentVideo({
  video,
  online,
  autoSave,
}: {
  video: Video;
  online: boolean;
  autoSave: boolean;
}) {
  const element = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const supportsSaving = canSaveDevelopmentVideo();

  useEffect(() => {
    let active = true;
    async function checkVideo() {
      try {
        if (supportsSaving && autoSave && online)
          await saveDevelopmentVideo(video);
        const available = await isDevelopmentVideoSaved(video);
        if (active) setSaved(available);
      } catch {
        // If automatic caching fails, playback and an explicit retry remain available.
      }
    }
    void checkVideo();
    return () => {
      active = false;
    };
  }, [autoSave, online, supportsSaving, video]);

  async function storeForOffline() {
    setDownloadError(false);
    setSaving(true);
    try {
      await saveDevelopmentVideo(video);
      setSaved(true);
    } catch {
      setDownloadError(true);
    } finally {
      setSaving(false);
    }
  }

  async function play() {
    const player = element.current;
    if (!player) return;
    if (player.error) player.load();
    setPlaybackError(false);
    try {
      await player.play();
      setStarted(true);
    } catch {
      setPlaybackError(true);
    }
  }

  return (
    <div className="development-video">
      <div className="development-video-frame">
        <video
          ref={element}
          src={video.src}
          poster={video.poster}
          crossOrigin="anonymous"
          preload="none"
          playsInline
          muted
          loop
          controls={started}
          aria-label={`Week ${video.week} development video`}
          aria-describedby="development-video-description"
          onError={() => {
            setPlaybackError(true);
            setStarted(false);
          }}
        />
        {!started && (online || saved) && (
          <button
            className="development-video-play"
            onClick={() => void play()}
          >
            <Play size={17} fill="currentColor" />
            Play week {video.week} video
          </button>
        )}
      </div>
      <div className="development-video-meta">
        <p id="development-video-description">
          Original Bumpora stage animation. Plays without sound.
        </p>
        <div className="development-video-actions">
          <a
            className="text-link"
            href={video.source}
            target="_blank"
            rel="noreferrer"
          >
            Mayo Clinic reference ↗
          </a>
          <a
            className="text-link"
            href={developmentVideoCredits}
            target="_blank"
            rel="noreferrer"
          >
            About the videos ↗
          </a>
          {saved ? (
            <span className="development-video-saved" role="status">
              <Check size={15} /> Saved offline
            </span>
          ) : (
            supportsSaving &&
            online && (
              <button
                className="text-link"
                onClick={() => void storeForOffline()}
                disabled={saving}
              >
                <Download size={15} />{" "}
                {saving ? "Saving video…" : "Save video offline"}
              </button>
            )
          )}
        </div>
        {!online && !saved && (
          <p role="status">
            Connect to the internet to play or save this video.
          </p>
        )}
        {playbackError && (online || saved) && (
          <p role="status">The video couldn’t play. Try again in a moment.</p>
        )}
        {downloadError && (
          <p role="status">
            The video couldn’t be saved. You can try again when connected.
          </p>
        )}
      </div>
    </div>
  );
}
