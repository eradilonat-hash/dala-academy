"use client";
import { useEffect, useRef, useState } from "react";
import {
  Maximize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Captions,
} from "lucide-react";
import { useDala } from "@/lib/store";
import { art } from "./base";
import type { Lesson } from "@/lib/catalog";
const chapters = [
  [0, "Кіріспе"],
  [70, "Қаулы"],
  [119, "Жаңа қоныстар"],
  [168, "Астық"],
  [226, "Көші-қон"],
  [277, "Табиғат"],
] as const;
const checks = [
  [116, 2],
  [208, 4],
  [317, 7],
];
function time(t: number) {
  return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
}
export function Video({ l }: { l: Lesson }) {
  const v = useRef<HTMLVideoElement>(null),
    { u, update } = useDala();
  const [pos, seek] = useState(0),
    [duration, length] = useState(0),
    [play, playing] = useState(false),
    [vol, volume] = useState(1),
    [sub, subtitles] = useState(false),
    [check, ask] = useState(-1),
    [choice, choose] = useState(-1),
    [local, file] = useState(""),
    [bad, failed] = useState(false);
  const seen = useRef(new Set<number>()),
    saved = useRef(0),
    tyn = !local && l.id === "tyn";
  const latest = useRef({ u, update });
  latest.current = { u, update };
  function save(t: number) {
    if (!local && t > 0) {
      const a = latest.current;
      a.update({ video: { ...a.u.video, [l.id]: t } });
      saved.current = t;
    }
  }
  useEffect(() => {
    const video = v.current;
    return () => {
      if (local) URL.revokeObjectURL(local);
      else if (video?.currentTime) save(video.currentTime);
    };
  }, [local]);
  function toggle() {
    const node = v.current!;
    if (node.paused) node.play().catch(() => failed(true));
    else node.pause();
  }
  const q = l.quiz[check];
  return (
    <div className="stack">
      <div
        className="player"
        onKeyDown={(e) => {
          if (e.key === "Escape" && check >= 0) ask(-1);
        }}
      >
        <video
          aria-label={l.title}
          ref={v}
          src={local || l.video}
          playsInline
          poster={art(l.image)}
          preload="metadata"
          onError={() => failed(true)}
          onClick={check < 0 ? toggle : undefined}
          onLoadedMetadata={(e) => {
            const node = e.currentTarget;
            length(node.duration);
            const start = local ? 0 : u.video[l.id] || 0;
            node.currentTime = start >= node.duration - 1 ? 0 : start;
            seen.current = new Set(
              checks.filter(([t]) => t < node.currentTime).map(([, i]) => i),
            );
            failed(false);
          }}
          onTimeUpdate={(e) => {
            const node = e.currentTarget,
              t = node.currentTime;
            seek(t);
            if (Math.abs(saved.current - t) > 5) save(t);
            if (tyn && !node.paused && check < 0)
              for (const [at, i] of checks) {
                if (t >= at && t < at + 1 && !seen.current.has(i)) {
                  seen.current.add(i);
                  node.pause();
                  ask(i);
                  choose(-1);
                }
              }
          }}
          onPlay={() => playing(true)}
          onPause={(e) => {
            playing(false);
            save(e.currentTarget.currentTime);
          }}
        >
          {tyn && (
            <track
              kind="subtitles"
              srcLang="kk"
              label="Қазақша"
              src="/media/tyn.vtt"
            />
          )}
        </video>
        {q ? (
          <div className="checkpoint stack">
            <b>{q.text}</b>
            {choice < 0 ? (
              q.options.map((x, i) => (
                <button className="chip" key={i} onClick={() => choose(i)}>
                  {x}
                </button>
              ))
            ) : (
              <p>
                {choice === q.answer ? "Дұрыс!" : "Қайта ойлан."} {q.why}
              </p>
            )}
            <button
              className="btn gold"
              onClick={() => {
                ask(-1);
                toggle();
              }}
            >
              Жалғастыру
            </button>
          </div>
        ) : (
          <>
            <input
              aria-label="Бейне уақыты"
              type="range"
              value={pos}
              max={duration || 1}
              step=".1"
              onChange={(e) => (v.current!.currentTime = +e.target.value)}
            />
            <div className="bar">
              <button aria-label={play ? "Кідірту" : "Ойнату"} onClick={toggle}>
                {play ? <Pause /> : <Play />}
              </button>
              <span>
                {time(pos)} / {time(duration)}
              </span>
              <button
                aria-label="Дыбыс"
                onClick={() => volume((v.current!.volume = vol ? 0 : 1))}
              >
                {vol ? <Volume2 /> : <VolumeX />}
              </button>
              <input
                type="range"
                aria-label="Дыбыс деңгейі"
                max="1"
                step=".05"
                value={vol}
                onChange={(e) => volume((v.current!.volume = +e.target.value))}
              />
              <select
                aria-label="Жылдамдық"
                defaultValue="1"
                onChange={(e) => (v.current!.playbackRate = +e.target.value)}
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => (
                  <option key={x} value={x}>
                    {x}×
                  </option>
                ))}
              </select>
              {tyn && (
                <button
                  aria-label="Қазақша субтитр"
                  aria-pressed={sub}
                  onClick={() => {
                    v.current!.textTracks[0].mode = sub ? "hidden" : "showing";
                    subtitles(!sub);
                  }}
                >
                  <Captions />
                </button>
              )}
              <button
                aria-label="Толық экран"
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : v.current!.parentElement!.requestFullscreen?.()
                }
              >
                <Maximize />
              </button>
            </div>
          </>
        )}
      </div>
      {bad && <p role="alert">Бейне ашылмады. Құрылғыңнан MP4 файлын таңда.</p>}
      {tyn && (
        <div className="flow">
          {chapters.map(([at, label]) => (
            <button
              key={at}
              className="chip"
              onClick={() => {
                ask(-1);
                v.current!.currentTime = at;
              }}
            >
              {time(at)} · {label}
            </button>
          ))}
        </div>
      )}
      <details>
        <summary>Құрылғыдан MP4 таңдау</summary>
        <input
          type="file"
          accept="video/mp4"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              file(URL.createObjectURL(f));
              ask(-1);
            }
          }}
        />
      </details>
    </div>
  );
}
