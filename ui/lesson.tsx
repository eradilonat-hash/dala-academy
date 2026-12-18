"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useDala, date } from "@/lib/store";
import { lessons } from "@/lib/lessons";
import { type Question } from "@/lib/catalog";
import { Cover, Meter, Go } from "./base";
import dynamic from "next/dynamic";
const Atlas = dynamic(() => import("./atlas"), { ssr: false });
import { Video } from "./video";
export function Quiz({
  items,
  end,
}: {
  items: Question[];
  end: (n: number, errors: string[]) => void;
}) {
  const [i, index] = useState(0),
    [answers, set] = useState<number[]>([]);
  const q = items[i],
    value = answers[i],
    right = value === q.answer;
  function next() {
    if (i + 1 < items.length) {
      index(i + 1);
      return;
    }
    const errors = items
      .filter((x, j) => x.answer !== answers[j])
      .map((x) => x.text + " " + x.why);
    end(
      Math.round((100 * (items.length - errors.length)) / items.length),
      errors,
    );
  }
  return (
    <div className="stack" key={i}>
      <b>
        {i + 1} / {items.length}
      </b>
      <Meter value={(answers.length / items.length) * 100} />
      <h3>{q.text}</h3>
      {q.options.map((o, j) => (
        <button
          key={j}
          disabled={value != null}
          className={
            "option " +
            (value == null
              ? ""
              : j === q.answer
                ? "correct"
                : j === value
                  ? "wrong"
                  : "")
          }
          onClick={() => set([...answers, j])}
        >
          {o}
          {value != null && j === q.answer && <Check />}
        </button>
      ))}
      {value != null && (
        <>
          <p role="status">
            {right ? "Дұрыс!" : "Қате."} {q.why}
          </p>
          <button className="btn" onClick={next}>
            {i + 1 < items.length ? "Келесі сұрақ" : "Нәтижені көру"}
            <ArrowRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}
const steps = [
  "Бейнесабақ",
  "Қысқаша конспект",
  "Негізгі даталар",
  "Тарихи карта",
  "Терминдер",
  "Интерактивті тапсырма",
  "Тест",
  "Қорытынды",
];
export function LessonPage({ id }: { id: string }) {
  const { u, db, update, award } = useDala(),
    l = [...lessons, ...db.custom].find((l) => l.id === id);
  const [review, explain] = useState<string[]>([]);
  const [step, select] = useState(l?.video ? 0 : 1),
    [active, set] = useState(0),
    [result, finish] = useState<number | null>(null),
    [practice, attempt] = useState<number | null>(null);
  useEffect(() => {
    if (l && u.last !== id) update({ last: id });
  }, [id]);
  if (!l)
    return (
      <>
        <h1>Сабақ табылмады</h1>
        <Go href="/courses">Сабақтарға оралу</Go>
      </>
    );
  const tabs = steps
    .map((_, i) => i)
    .filter((i) =>
      i === 0
        ? l.video
        : i === 2
          ? l.dates.length
          : i === 3
            ? l.place >= 0
            : i === 4
              ? l.terms.length
              : i === 5
                ? l.task || l.terms.length
                : i === 6
                  ? l.quiz.length
                  : true,
    );
  function go(i: number) {
    select(i);
    set(0);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const best = u.results[id],
    next = lessons.find(
      (k) => k.grade === l.grade && k.id !== id && !u.results[k.id],
    );
  const source = l.source.startsWith("https://") ? (
    <a href={l.source} rel="noreferrer" target="_blank">
      Дереккөз · {new URL(l.source).hostname}
    </a>
  ) : (
    l.source
  );
  return (
    <>
      <Link href={"/courses/" + l.grade}>{l.grade}-сынып · Сабақтар</Link>
      <h1>{l.title}</h1>
      <div className="reader">
        <div className="tabs steps" aria-label="Сабақ бөлімдері">
          {tabs.map((i, n) => (
            <button
              key={i}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "center",
                  behavior: "instant",
                });
                go(i);
              }}
              aria-pressed={i === step}
            >
              {n + 1}. {steps[i]}
            </button>
          ))}
        </div>
        <article key={step} className="stack read">
          {step === 0 && <Video l={l} />}
          {step === 1 && (
            <>
              <div className="picture">
                <Cover id={l.image} eager />
              </div>
              {l.body.map((s, i) => (
                <div key={i} className="stack">
                  <p>{s}</p>
                  {id === "tyn" && i === 2 && (
                    <div className="box stack">
                      <h3>1954 жылы игерілген жер</h3>
                      {[
                        ["КСРО", 13.4],
                        ["Қазақстан", 6.5],
                      ].map(([n, k]) => (
                        <div key={n}>
                          {n} · <b>{String(k).replace(".", ",")} млн га</b>
                          <Meter value={(Number(k) / 13.4) * 100} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <small>
                {source}
                {id === "botai" && (
                  <>
                    {" "}
                    ·{" "}
                    <a href="https://pubmed.ncbi.nlm.nih.gov/19265018/">
                      Бие сүті туралы зерттеу
                    </a>
                  </>
                )}
              </small>
            </>
          )}
          {step === 2 && (
            <>
              <h3>Негізгі даталар</h3>
              <div className="tabs">
                {l.dates.map(([year], i) => (
                  <button
                    key={year}
                    onClick={() => set(i)}
                    aria-pressed={i === active}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <p key={active} className="box">
                {l.dates[active][1]}
              </p>
            </>
          )}
          {step === 3 && (
            <>
              <h3>Тарихи карта</h3>
              {l.id === "people" && (
                <p>
                  Қаратаудағы тас дәуірі тұрақтарын кейінгі Ботай қонысымен
                  салыстыр.
                </p>
              )}
              <Atlas initial={l.place} />
              <Go href={"/map?place=" + l.place}>Картаны зерттеу</Go>
            </>
          )}
          {step === 4 && (
            <>
              <h3>Мағынасын білу үшін сөзді таңда</h3>
              {l.terms.map(([t, s]) => (
                <details className="box" key={t}>
                  <summary>{t}</summary>
                  <p>{s}</p>
                </details>
              ))}
            </>
          )}
          {step === 5 &&
            (practice === null ? (
              <Quiz
                items={[l.task || l.quiz[l.quiz.length - 1]]}
                end={(n) => {
                  attempt(n);
                  if (n) award("task-" + id, 20);
                }}
              />
            ) : (
              <>
                <h3>
                  {practice
                    ? "Тапсырма орындалды!"
                    : "Тағы бір рет байқап көр."}
                </h3>
                <button className="chip" onClick={() => attempt(null)}>
                  Қайталау
                </button>
                {id === "tyn" && <Go href="/games/farm">Дала тағдыры</Go>}
              </>
            ))}
          {step === 6 && (
            <Quiz
              items={l.quiz}
              end={(score, errors) => {
                award(id, score, { score, errors, date: date() });
                explain(errors);
                finish(score);
                go(7);
              }}
            />
          )}
          {step === 7 && (
            <>
              <h3>Қорытынды</h3>
              <p>
                {l.id === "tyn"
                  ? "Тың игеру астық өндірісін арттырды. Жайылымның тарылуы мен эрозия ауыл шаруашылығында табиғи тепе-теңдікті сақтаудың маңызын көрсетті."
                  : l.body[0]}
              </p>
              {result !== null || best ? (
                <>
                  <h3>Баға · {result ?? best.score}%</h3>
                  <Meter value={result ?? best.score} />
                  <p>
                    {(result ?? best.score) >= 60
                      ? "Сабақ аяқталды!"
                      : "Сабақты аяқтау үшін кемінде 60% жина."}{" "}
                    Үздік нәтижең — {best.score}%.
                  </p>
                  {(result === null ? best.errors : review).map((e) => (
                    <p key={e}>{e}</p>
                  ))}
                </>
              ) : (
                <p>
                  {l.quiz.length
                    ? "Тестті орындап, біліміңді тексер."
                    : "Материалды оқып шықтың."}
                </p>
              )}
              {l.quiz.length > 0 ? (
                <button className="chip" onClick={() => go(6)}>
                  {best ? "Тестті қайталау" : "Тестті бастау"}
                </button>
              ) : (
                <button
                  className="btn"
                  onClick={() =>
                    award(id, 40, { score: 100, errors: [], date: date() })
                  }
                >
                  Оқып шықтым
                </button>
              )}
              <Go href={next ? "/lesson/" + next.id : "/dashboard"}>
                {next ? "Келесі сабақ" : "Жеке кабинет"}
              </Go>
            </>
          )}
          {step < 5 && (
            <button
              className="btn"
              onClick={() => go(tabs[tabs.indexOf(step) + 1])}
            >
              {steps[tabs[tabs.indexOf(step) + 1]]}
              <ArrowRight size={19} />
            </button>
          )}
          {step === 5 && practice !== null && (
            <button className="btn" onClick={() => go(6)}>
              Тестті бастау
            </button>
          )}
        </article>
      </div>
    </>
  );
}
