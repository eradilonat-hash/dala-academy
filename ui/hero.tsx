"use client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { Go, Mark, art } from "./base";
function Sound() {
  const ref = useRef<HTMLAudioElement>(null),
    [on, set] = useState(false);
  return (
    <>
      <audio
        preload="none"
        loop
        src="/media/steppe.mp3"
        ref={ref}
        onPlaying={() => set(true)}
        onPause={() => set(false)}
      />
      <button
        className="sound"
        aria-label={on ? "Дыбысты өшіру" : "Дыбысты қосу"}
        aria-pressed={on}
        onClick={() => (on ? ref.current?.pause() : ref.current?.play())}
      >
        <span className="circle">{on ? <Volume2 /> : <VolumeX />}</span>
        <span>{on ? "Дыбысты өшіру" : "Дыбысты қосу"}</span>
      </button>
    </>
  );
}
const scenes = ["hero", 18, 19];
export default function Hero() {
  const [photo, show] = useState(0),
    [intro, set] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number;
    try {
      if (!localStorage.dalaSeen) {
        set(true);
        localStorage.dalaSeen = "1";
      }
    } catch {}
    timer = window.setTimeout(() => set(false), 1390);
    const el = scene.current!;
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse" && scrollY < innerHeight)
        el.style.setProperty(
          "--x",
          (e.clientX / innerWidth - 0.5) * -13 + "px",
        );
    }
    function scroll() {
      if (scrollY < innerHeight * 1.2)
        el.style.setProperty("--y", Math.min(scrollY * 0.18, 160) + "px");
    }
    addEventListener("pointermove", move);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", scroll);
      clearTimeout(timer);
    };
  }, []);
  return (
    <section className="hero">
      {intro && (
        <button
          className="intro"
          aria-label="Өткізу"
          onClick={() => set(false)}
        >
          <Mark />
          <i />
          <span>Өткізу</span>
        </button>
      )}
      <div className="scene" ref={scene}>
        <img
          key={photo}
          fetchPriority="high"
          className="land"
          src={art(scenes[photo])}
          alt={
            [
              "Күн шығып келе жатқан даладағы салт атты батыр",
              "Құм арасындағы керуен",
              "Қазақ хандары",
            ][photo]
          }
        />
        {!photo && (
          <>
            <div className="cloud" />
            <div className="grass" />
            <div className="light" />
            <svg className="birds" viewBox="0 0 220 95" aria-hidden="true">
              {[
                [35, 50, 1],
                [90, 30, 0.7],
                [12, 26, 0.45],
                [130, 54, 0.52],
                [70, 69, 0.45],
                [150, 19, 0.35],
                [188, 40, 0.33],
              ].map(([x, y, s], i) => (
                <g
                  transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
                  key={i}
                >
                  <path
                    style={{ animationDelay: -i * 0.7 + "s" }}
                    d="M-17 -5Q-5 -4 0 0Q4 -7 16 -10Q6 -5 1 4L-1 4Q-6 -2 -17 -5Z"
                  />
                </g>
              ))}
            </svg>
          </>
        )}
      </div>
      <div className="shade" />
      <div className="wrap heroCopy">
        <svg
          aria-hidden="true"
          className="orn"
          viewBox="0 0 162 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.55"
        >
          <path d="M0 11H48l6-5 5 5-5 5-6-5M162 11h-48l-6 5-5-5 5-5 6 5M81 1 91 11 81 21 71 11Z" />
          <path
            id="sw"
            d="M75 11q-13-17-13-4c0 5 8 3 5 0M75 11q-13 17-13 4c0-5 8-3 5 0"
          />
          <use href="#sw" transform="translate(162) scale(-1 1)" />
          <path d="m81 7 4 4-4 4-4-4Z" fill="currentColor" />
        </svg>
        <h1>
          <span>Тарихты жаттама.</span> <em>Оны сезін.</em>
        </h1>
        <p>
          Қазақстан тарихын анимациялық фильмдер, интерактивті карталар мен
          қызықты ойындар арқылы зертте.
        </p>
        <div className="flow">
          <Go gold href="/courses">
            Саяхатты бастау
          </Go>
          <Link className="btn outline" href="/lesson/tyn">
            <Play size={17} fill="currentColor" /> Демо сабақты көру
          </Link>
        </div>
      </div>
      <div className="wrap controls">
        <Sound />
        <a href="#eras" className="down" aria-label="Дәуірлерге өту">
          <span />
          <ChevronDown size={17} />
        </a>
        <div className="slides">
          <b>0{photo + 1}</b>
          <div>
            {scenes.map((n, i) => (
              <i key={n} className={i === photo ? "active" : ""} />
            ))}
          </div>
          03
          <button
            aria-label="Алдыңғы көрініс"
            className="circle"
            onClick={() => show((photo + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Келесі көрініс"
            className="circle"
            onClick={() => show((photo + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
