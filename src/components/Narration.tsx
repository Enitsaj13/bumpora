import { useEffect, useState, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  FileText,
  Captions,
  Headphones,
} from "lucide-react";
import { Modal } from "./Modal";
export function Narration({
  content,
}: {
  content: { week: number; script: readonly string[]; source: string };
}) {
  const [playing, setPlaying] = useState(false),
    [paused, setPaused] = useState(false),
    [index, setIndex] = useState(0),
    [captions, setCaptions] = useState(true),
    [transcript, setTranscript] = useState(false),
    [volume, setVolume] = useState(0.85),
    [unavailable, setUnavailable] = useState(false);
  const generation = useRef(0),
    utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(
    () => () => {
      generation.current++;
      if (supported) window.speechSynthesis.cancel();
    },
    [content.week, supported],
  );
  function stop() {
    generation.current++;
    if (supported) window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
    setIndex(0);
  }
  function speak(i: number, gen: number, level = volume) {
    if (gen !== generation.current) return;
    if (i >= content.script.length) {
      setPlaying(false);
      setPaused(false);
      setIndex(0);
      return;
    }
    setIndex(i);
    const speech = new SpeechSynthesisUtterance(content.script[i]);
    utterance.current = speech;
    speech.lang = "en-US";
    speech.rate = 0.88;
    speech.volume = level;
    speech.onend = () => speak(i + 1, gen, level);
    speech.onerror = (e) => {
      if (
        gen === generation.current &&
        e.error !== "interrupted" &&
        e.error !== "canceled"
      ) {
        setUnavailable(true);
        setPlaying(false);
      }
    };
    window.speechSynthesis.speak(speech);
  }
  function toggle() {
    if (!supported) {
      setUnavailable(true);
      return;
    }
    if (playing) {
      window.speechSynthesis.pause();
      setPlaying(false);
      setPaused(true);
    } else if (paused) {
      window.speechSynthesis.resume();
      setPlaying(true);
      setPaused(false);
    } else {
      window.speechSynthesis.cancel();
      setUnavailable(false);
      setPlaying(true);
      const gen = ++generation.current;
      speak(index, gen);
    }
  }
  return (
    <div className="narration">
      <div className="narration-main">
        <button
          className="play-button"
          onClick={toggle}
          aria-label={playing ? "Pause narration" : "Play narration"}
        >
          {playing ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
        </button>
        <div className="narration-title">
          <b>Your week {content.week}, narrated</b>
          <span>
            <Headphones size={11} /> A moment to connect · browser voice
          </span>
        </div>
        <div className="narration-tools">
          <button
            className="icon-btn"
            title="Restart narration"
            aria-label="Restart narration"
            onClick={() => {
              stop();
              if (supported) {
                setPlaying(true);
                speak(0, ++generation.current);
              } else setUnavailable(true);
            }}
          >
            <RotateCcw size={16} />
          </button>
          <button
            className={`icon-btn ${captions ? "selected" : ""}`}
            aria-label="Toggle captions"
            aria-pressed={captions}
            onClick={() => setCaptions(!captions)}
          >
            <Captions size={19} />
          </button>
          <button
            className="icon-btn"
            aria-label="Read full transcript"
            title="Read transcript"
            onClick={() => setTranscript(true)}
          >
            <FileText size={17} />
          </button>
          <button
            className="icon-btn volume-button"
            title="Mute or unmute narration"
            aria-label="Mute or unmute narration"
            aria-pressed={volume === 0}
            onClick={() => {
              const nextVolume = volume ? 0 : 0.85;
              setVolume(nextVolume);
              if (playing || paused) {
                window.speechSynthesis.cancel();
                const gen = ++generation.current;
                setPaused(false);
                setPlaying(playing);
                if (playing) speak(index, gen, nextVolume);
              }
            }}
          >
            {volume ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </div>
      <div className="narration-progress">
        <span
          style={{
            width: `${playing || paused ? ((index + 1) / content.script.length) * 100 : 0}%`,
          }}
        />
      </div>
      {captions && (playing || paused) && (
        <p className="caption" aria-live="polite">
          {content.script[index]}
        </p>
      )}
      {unavailable && (
        <p className="field-note">
          A device voice is unavailable. You can read the full transcript.
          Offline voice support depends on your device.
        </p>
      )}
      {transcript && (
        <Modal
          title={`Week ${content.week} · A little moment together`}
          onClose={() => setTranscript(false)}
        >
          <div className="transcript">
            {content.script.map((p, i) => (
              <p key={p} className={index === i && playing ? "current" : ""}>
                {p}
              </p>
            ))}
          </div>
          <label className="volume-slider">
            Narration volume
            <input
              type="range"
              min="0"
              max="1"
              step=".05"
              value={volume}
              onChange={(e) => {
                stop();
                setVolume(Number(e.target.value));
              }}
            />
          </label>
          <p className="field-note">
            Original script based on prenatal references. Not yet reviewed by a
            healthcare professional. Captions follow each spoken paragraph.
          </p>
          <a
            className="text-link"
            href={content.source}
            target="_blank"
            rel="noreferrer"
          >
            Read the development reference ↗
          </a>
        </Modal>
      )}
    </div>
  );
}
