"use client";
import { useState } from "react";
import { Medals } from "./medals";
import Link from "next/link";
import { Lock, Check, ArrowUpRight, MapPin } from "lucide-react";
import { useDala, level, levels, streak, done, total, date } from "@/lib/store";
import { programs } from "@/lib/catalog";
import { lessons } from "@/lib/lessons";
import { Go, Cover, Meter } from "./base";
export function Course({ grade }: { grade: number }) {
  const { u, update } = useDala(),
    list = lessons.filter((l) => l.grade === grade);
  return (
    <>
      <h1>{grade}-сынып</h1>
      <h3>{programs[grade - 5]}</h3>
      <p>
        {list.length} сабақ · {list.filter((l) => done(u, l.id)).length} сабақ
        аяқталды
      </p>
      {list.map((l) => (
        <Link key={l.id} className="course row" href={"/lesson/" + l.id}>
          <div className="picture">
            <Cover id={l.image} />
          </div>
          <div>
            {l.title}
            <p className="note">
              {l.quiz.length} сұрақ ·{" "}
              {u.results[l.id]?.score != null
                ? u.results[l.id].score + "%"
                : "Басталмады"}
            </p>
          </div>
          {done(u, l.id) ? <Check /> : <ArrowUpRight />}
        </Link>
      ))}
      {grade !== u.grade && (
        <button className="chip" onClick={() => update({ grade })}>
          Өз сыныбым ретінде таңдау
        </button>
      )}
      <Go href="/dashboard">Жеке кабинет</Go>
    </>
  );
}
export function Library() {
  const [q, set] = useState("");
  const list = lessons.filter((l) =>
    [l.title, ...l.body, ...l.terms.flat()]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <>
      <h1>Кітапхана</h1>
      <input
        type="search"
        placeholder="Сөзді немесе тақырыпты ізде"
        aria-label="Кітапханадан іздеу"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!list.length && <p>Ештеңе табылмады. Басқа сөз жазып көр.</p>}
      {list.map((l) => (
        <details key={l.id} className="box">
          <summary>
            {l.grade}-сынып · {l.title}
          </summary>
          <div className="stack">
            {l.terms.map(([word, d]) => (
              <p key={word}>
                <b>{word}</b> — {d}
              </p>
            ))}
            <small>
              {l.source.startsWith("https") ? (
                <a target="_blank" rel="noreferrer" href={l.source}>
                  Дереккөзді ашу
                </a>
              ) : (
                l.source
              )}
            </small>
            <Go href={"/lesson/" + l.id}>Сабаққа өту</Go>
          </div>
        </details>
      ))}
    </>
  );
}
export function Dashboard() {
  const { db, u } = useDala(),
    list = lessons.filter((l) => l.grade === u.grade),
    all = [...lessons, ...db.custom];
  const current = list.find((l) => !done(u, l.id)),
    last = all.find((l) => l.id === u.last) ?? current ?? list[0];
  const days = Array.from({ length: 7 }, (_, i) => date(i - 6)),
    work = db.work.filter((w) =>
      db.groups.some((g) => g.id === w.group && g.members.includes(u.id)),
    );
  const repeat = all.filter((l) => u.results[l.id]?.errors.length);
  return (
    <>
      <h1>Қайырлы күн, {u.name}!</h1>
      <div className="banner stack">
        <Cover id={last.image} />
        <h2>{last.title}</h2>
        <Go gold href={"/lesson/" + last.id}>
          {u.last ? "Жалғастыру" : "Оқуды бастау"}
        </Go>
      </div>
      <div className="stats">
        {[
          [levels[level(u)], total(u) + " XP"],
          ["Үздіксіз оқу", streak(u) + " күн"],
          ["Бүгінгі мақсат", (u.days[date()] || 0) + " / " + u.goal + " XP"],
          [
            "Оқу барысы",
            list.filter((l) => done(u, l.id)).length +
              " / " +
              list.length +
              " сабақ",
          ],
        ].map(([n, v]) => (
          <div key={n}>
            <small>{n}</small>
            <h3>{v}</h3>
          </div>
        ))}
      </div>
      <h3>Оқу бағытың · {u.grade}-сынып</h3>
      <div className="trail">
        {list.length > 1 && (
          <svg
            aria-hidden="true"
            className="trailLine"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d="M15 26 C32 26 28 62 50 62 S69 26 85 26"
              vectorEffect="non-scaling-stroke"
              pathLength="1"
              fill="none"
              stroke="#9c7738"
              strokeWidth="2"
              strokeDasharray="4 6"
            />
          </svg>
        )}
        {list.map((l, i) => {
          const lock = i > 0 && !done(u, list[i - 1].id) && !u.results[l.id];
          const part = (
            <>
              <div className="picture">
                <Cover id={l.image} />
              </div>
              {lock ? <Lock /> : done(u, l.id) ? <Check /> : <MapPin />}
              {l.title}
            </>
          );
          return lock ? (
            <div key={l.id}>{part}</div>
          ) : (
            <Link key={l.id} href={"/lesson/" + l.id}>
              {part}
            </Link>
          );
        })}
      </div>
      {current && (
        <Link href={"/lesson/" + current.id}>
          Келесі сабақ · {current.title} <ArrowUpRight size={18} />
        </Link>
      )}
      <div className="split">
        <div className="stack">
          <h3>Апталық белсенділік</h3>
          <div className="chart">
            {days.map((d) => (
              <div key={d}>
                {u.days[d] || 0}
                <i
                  style={{
                    height:
                      4 +
                      ((u.days[d] || 0) * 86) /
                        Math.max(1, ...days.map((d) => u.days[d] || 0)),
                  }}
                />
                {d.slice(8)}
              </div>
            ))}
          </div>
          <small>Соңғы жеті күндегі XP</small>
        </div>
        <div className="stack">
          <h3>Үй тапсырмасы</h3>
          {work.map((w) => (
            <Link key={w.id} href={"/lesson/" + w.lesson}>
              {all.find((l) => l.id === w.lesson)?.title} · {w.due}{" "}
              {done(u, w.lesson) && <Check />}
            </Link>
          ))}
          {!work.length && (
            <p>
              Әзірге тапсырма жоқ. <Link href="/profile">Сыныпқа қосылу</Link>
            </p>
          )}
          <h3>Қайталау</h3>
          {repeat.length ? (
            repeat.map((l) => (
              <Link href={"/lesson/" + l.id} key={l.id}>
                {l.title}
              </Link>
            ))
          ) : (
            <p>Қайталауды қажет ететін тақырып жоқ.</p>
          )}
        </div>
      </div>
      <h3>Алған медальдарым</h3>
      <Medals recent />
      <Go href="/achievements">Жетістіктерім</Go>
    </>
  );
}
