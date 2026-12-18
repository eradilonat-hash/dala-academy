"use client";
import { useEffect, useRef, useState } from "react";
import { useDala, done as passed } from "@/lib/store";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { catalog, eras, films, games, grades, programs } from "@/lib/catalog";
import { Cover, Go, Meter } from "./base";
export function Eras() {
  const rail = useRef<HTMLDivElement>(null);
  function scroll(d: number) {
    const el = rail.current!;
    el.scrollTo({
      left:
        d === 1 && el.scrollWidth - el.clientWidth - el.scrollLeft < 4
          ? 0
          : d === -1 && el.scrollLeft < 2
            ? el.scrollWidth
            : el.scrollLeft + d * (el.firstElementChild!.clientWidth + 20),
    });
  }
  return (
    <section id="eras" className="wrap block">
      <div className="between title">
        <h2>Өз дәуіріңді таңда</h2>
        <div className="flow">
          <button
            className="circle"
            aria-label="Алдыңғы дәуір"
            onClick={() => scroll(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label="Келесі дәуір"
            onClick={() => scroll(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div ref={rail} className="rail">
        {eras.map(([name, period, id], i) => (
          <Link className="poster" key={id} href={"/lesson/" + id}>
            <Cover id={i} />
            <div>
              <h3>{name}</h3>
              <span>
                {period}
                <b>
                  Зерттеу <ArrowRight size={17} />
                </b>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Courses({ initial = 5 }: { initial?: number }) {
  const { u } = useDala();
  const [grade, set] = useState(u.id === "guest" ? initial : u.grade);
  const list = catalog.filter((l) => l[1] === grade),
    done = Object.keys(u.results).filter((id) => passed(u, id));
  return (
    <div className="wrap block">
      <h2 className="title">Сыныбыңды таңда</h2>
      <div className="tabs grades">
        {grades.map((n) => (
          <button
            key={n}
            aria-label={n + "-сынып"}
            aria-pressed={n === grade}
            onClick={() => set(n)}
          >
            {n}
            <span>-сынып</span>
          </button>
        ))}
      </div>
      <div key={grade} className="feature">
        <div className="picture">
          <Cover id={list[0][3]} />
        </div>
        <div className="stack">
          <h3>{programs[grade - 5]}</h3>
          <p>
            {grade}-сынып · {list.length} сабақ ·{" "}
            {list.filter(([id]) => done.includes(id)).length} сабақ аяқталды
          </p>
          <Meter
            value={
              (list.filter(([id]) => done.includes(id)).length * 100) /
              list.length
            }
          />
          {list.map(([id, , name]) => (
            <Link className="between row" href={"/lesson/" + id} key={id}>
              {name}
              <ArrowUpRight size={18} />
            </Link>
          ))}
          <div className="flow">
            <Go
              href={
                "/lesson/" +
                (list.find(([id]) => !done.includes(id)) ?? list[0])[0]
              }
            >
              Сабақты бастау
            </Go>
            <Link href={"/courses/" + grade}>Бағдарлама</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Videos() {
  const pos = useDala().u.video.tyn || 0;
  return (
    <div className="tiles videos">
      {films.map(([name, id, kind], i) => {
        const content = (
          <>
            <div className="picture">
              <Cover id={id} />
              {!i && (
                <span className="circle">
                  <Play fill="currentColor" />
                </span>
              )}
              <span className="status">{i ? "Дайындалып жатыр" : "05:59"}</span>
              {!i && <Meter value={(pos / 359) * 100} />}
            </div>
            <small>{kind}</small>
            <h3>{name}</h3>
          </>
        );
        return i ? (
          <article key={name}>{content}</article>
        ) : (
          <Link key={name} href="/lesson/tyn">
            {content}
          </Link>
        );
      })}
    </div>
  );
}
export function Games() {
  return (
    <div className="tiles games">
      {games.map(([id, title, desc], i) => (
        <Link key={id} href={"/games/" + id}>
          <div className="picture">
            <Cover id={9 + i} />
          </div>
          <h3 className="between">
            {title} <ArrowUpRight />
          </h3>
          <p>{desc}</p>
        </Link>
      ))}
    </div>
  );
}
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let clean = () => {},
      cancel = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancel) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          document.querySelectorAll(".block").forEach((el) => {
            if (el.getBoundingClientRect().top < innerHeight) return;
            gsap.from(el, {
              y: 32,
              opacity: 0.15,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 97%", once: true },
            });
            const pic = el.querySelector(".picture");
            if (pic)
              gsap.from(pic, {
                clipPath: "inset(0 0 15% 0)",
                duration: 0.76,
                scrollTrigger: { trigger: pic, start: "top 95%", once: true },
              });
          });
        });
        clean = () => ctx.revert();
      },
    );
    return () => {
      cancel = true;
      clean();
    };
  }, []);
  return null;
}
