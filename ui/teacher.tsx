"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDala, cloud, date } from "@/lib/store";
import { lessons } from "@/lib/lessons";
import type { Lesson, Question } from "@/lib/catalog";
import { Go, Meter } from "./base";
import { Grade } from "./auth";
const titles: Record<string, string> = {
  teacher: "Мұғалім кабинеті",
  classes: "Менің сыныптарым",
  students: "Оқушылар",
  lessons: "Сабақтар",
  work: "Үй тапсырмасы",
  tests: "Тест құрастыру",
  results: "Нәтижелер",
  stats: "Статистика",
};
function csv(rows: (string | number)[][]) {
  const raw = rows
    .map((r) =>
      r
        .map((v) => {
          const s = String(v).replaceAll('"', '""');
          return '"' + (/^\s*[=+@-]/.test(s) ? "'" : "") + s + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", raw], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "dala-" + date() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function Editor({ tests }: { tests: boolean }) {
  const { u, db, save, toast } = useDala(),
    own = db.custom.filter((l) => l.owner === u.id);
  const blank = (): Lesson => ({
    id: "",
    grade: 5,
    title: "",
    image: 11,
    place: -1,
    terms: [],
    dates: [],
    quiz: [],
    source: "Мұғалім материалы",
    body: [""],
  });
  const [draft, set] = useState(blank),
    [base, select] = useState("");
  function edit(p: Partial<Lesson>) {
    set({ ...draft, ...p });
  }
  function change(i: number, p: Partial<Question>) {
    edit({ quiz: draft.quiz.map((q, j) => (i === j ? { ...q, ...p } : q)) });
  }
  function add() {
    edit({
      quiz: [
        ...draft.quiz,
        { text: "", options: ["", "", ""], answer: 0, why: "" },
      ],
    });
  }
  function load(id: string) {
    select(id);
    const l = [...own, ...lessons].find((l) => l.id === id);
    if (l)
      set({
        ...l,
        id: own.some((x) => x.id === id) ? id : "",
        body: [l.body.join("\n\n")],
      });
    else set(blank());
  }
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !draft.title.trim() ||
          !draft.body[0].trim() ||
          (tests && !draft.quiz.length) ||
          draft.quiz.some(
            (q) =>
              !q.text.trim() ||
              !q.why.trim() ||
              q.options.some((s) => !s.trim()) ||
              new Set(q.options.map((s) => s.trim())).size !== 3,
          )
        ) {
          toast("Атауды, мәтінді және әртүрлі жауап нұсқаларын толтырыңыз.");
          return;
        }
        if (
          draft.video &&
          !/^https:\/\/[^\s]+$|^\/media\/[\w.-]+\.mp4$/i.test(draft.video)
        )
          return toast(
            "HTTPS мекенжайын немесе /media/атау.mp4 жолын енгізіңіз.",
          );
        const l = {
          ...draft,
          task: undefined,
          video: draft.video || undefined,
          owner: u.id,
          id: draft.id || crypto.randomUUID(),
        };
        save({ custom: [...db.custom.filter((x) => x.id !== l.id), l] });
        set(l);
        select(l.id);
        toast("Сақталды");
      }}
    >
      <label>
        Сабақты таңдау
        <select value={base} onChange={(e) => load(e.target.value)}>
          <option value="">Жаңа сабақ</option>
          {own.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
          <optgroup label="Көшірмесін жасау">
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <div className="stack box">
        <Grade value={draft.grade} onChange={(grade) => edit({ grade })} />
        <label>
          Сабақ атауы
          <input
            required
            maxLength={120}
            value={draft.title}
            onChange={(e) => edit({ title: e.target.value })}
          />
        </label>
        <label>
          Сабақ мәтіні
          <textarea
            required
            maxLength={15000}
            value={draft.body[0]}
            onChange={(e) => edit({ body: [e.target.value] })}
          />
        </label>
        <label>
          Бейне сілтемесі (MP4)
          <input
            placeholder="/media/lesson.mp4"
            value={draft.video || ""}
            onChange={(e) => edit({ video: e.target.value.trim() })}
          />
        </label>
      </div>
      {draft.quiz.map((q, i) => (
        <fieldset className="box stack" key={i}>
          <legend>{i + 1}-сұрақ</legend>
          <label>
            Сұрақ
            <input
              value={q.text}
              required
              onChange={(e) => change(i, { text: e.target.value })}
            />
          </label>
          {q.options.map((o, j) => (
            <label key={j}>
              {j + 1}-жауап
              <input
                value={o}
                required
                onChange={(e) =>
                  change(i, {
                    options: q.options.map((s, k) =>
                      k === j ? e.target.value : s,
                    ),
                  })
                }
              />
            </label>
          ))}
          <label>
            Дұрыс жауап
            <select
              value={q.answer}
              onChange={(e) => change(i, { answer: +e.target.value })}
            >
              {q.options.map((_, j) => (
                <option key={j} value={j}>
                  {j + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            Түсіндірме
            <input
              value={q.why}
              required
              onChange={(e) => change(i, { why: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="chip"
            onClick={() => edit({ quiz: draft.quiz.filter((_, j) => j !== i) })}
          >
            Сұрақты алып тастау
          </button>
        </fieldset>
      ))}
      <div className="flow">
        <button type="button" className="chip" onClick={add}>
          Сұрақ қосу
        </button>
        <button className="btn">Сақтау</button>
        {draft.id && <Link href={"/lesson/" + draft.id}>Алдын ала көру</Link>}
      </div>
    </form>
  );
}
export function Teacher() {
  const p = usePathname().split("/").at(-1)!,
    { db, save, toast, u } = useDala();
  const groups = db.groups.filter((g) => g.owner === u.id),
    [choice, choose] = useState(""),
    group = groups.find((g) => g.id === choice) ?? groups[0];
  const all = [...lessons, ...db.custom.filter((l) => l.owner === u.id)];
  const members = db.users.filter((a) => group?.members.includes(a.id)),
    work = db.work.filter((w) => w.group === group?.id);
  const rows = work.flatMap((w) =>
    members.map((m) => {
      const r = m.results[w.lesson];
      return {
        title: all.find((l) => l.id === w.lesson)?.title || "Сабақ",
        student: m.id,
        name: m.name,
        score: r?.score,
        date: r?.date,
        due: w.due,
        id: w.lesson,
      };
    }),
  );
  const select = groups.length ? (
    <label>
      Сынып
      <select value={group.id} onChange={(e) => choose(e.target.value)}>
        {groups.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
    </label>
  ) : (
    <Go href="/teacher/classes">Сынып құру</Go>
  );
  const labels = ["Оқушы", "Сабақ", "Үздік баға", "Күні", "Мерзімі"],
    values = rows.map((r) => [
      r.name,
      r.title,
      r.score == null ? "Орындалмады" : r.score + "%",
      r.date || "—",
      r.due,
    ]);
  return (
    <>
      <h1>{titles[p]}</h1>
      {!cloud && (
        <small>Демо режимі · Осы браузердегі деректер ғана көрсетіледі.</small>
      )}
      {p === "teacher" && (
        <>
          <div className="stats">
            {[
              ["Сынып", groups.length],
              ["Оқушы", new Set(groups.flatMap((g) => g.members)).size],
              [
                "Үй тапсырмасы",
                db.work.filter((w) => groups.some((g) => g.id === w.group))
                  .length,
              ],
            ].map(([t, n]) => (
              <div key={t}>
                <small>{t}</small>
                <h3>{n}</h3>
              </div>
            ))}
          </div>
          <div className="flow">
            <Go href="/teacher/classes">Сынып құру</Go>
            <Go href="/teacher/tests">Тест құрастыру</Go>
            <Go href="/teacher/work">Тапсырма беру</Go>
          </div>
        </>
      )}
      {p === "classes" && (
        <>
          <form
            className="flow"
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(
                new FormData(e.currentTarget).get("name"),
              ).trim();
              if (!name) return;
              const id = crypto
                .randomUUID()
                .replaceAll("-", "")
                .slice(0, 12)
                .toUpperCase();
              save({
                groups: [...db.groups, { owner: u.id, name, id, members: [] }],
              });
              e.currentTarget.reset();
            }}
          >
            <input
              name="name"
              required
              maxLength={50}
              placeholder="Сынып атауы"
              aria-label="Сынып атауы"
            />
            <button className="btn">Сынып құру</button>
          </form>
          <p>Оқушы «Баптаулар» бөлімінде кодты енгізіп, сыныпқа қосылады.</p>
          {groups.map((g) => (
            <div className="between box" key={g.id}>
              <h3>{g.name}</h3>
              <span>{g.members.length} оқушы</span>
              <code>{g.id}</code>
              <button
                className="chip"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(g.id);
                    toast("Код көшірілді");
                  } catch {
                    toast("Кодты қолмен көшіріңіз");
                  }
                }}
              >
                Кодты көшіру
              </button>
            </div>
          ))}
        </>
      )}
      {["students", "work", "results", "stats"].includes(p) && select}
      {p === "students" &&
        (members.length ? (
          members.map((m) => (
            <div className="between row" key={m.id}>
              {m.name}
              <span>
                {
                  rows.filter((r) => r.score != null && r.student === m.id)
                    .length
                }{" "}
                тапсырма орындалды
              </span>
            </div>
          ))
        ) : (
          <p>Сыныпқа әлі ешкім қосылған жоқ.</p>
        ))}
      {["lessons", "tests"].includes(p) && <Editor tests={p === "tests"} />}
      {p === "work" && group && (
        <>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                lesson = String(f.get("lesson")),
                due = String(f.get("due"));
              if (work.some((w) => w.lesson === lesson))
                return toast("Бұл сабақ сыныпқа берілген.");
              save({
                work: [
                  ...db.work,
                  { group: group.id, id: crypto.randomUUID(), lesson, due },
                ],
              });
              toast("Тапсырма берілді");
            }}
          >
            <label>
              Сабақ
              <select aria-label="Сабақ" name="lesson">
                {all.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Мерзімі
              <input type="date" name="due" min={date()} required />
            </label>
            <button className="btn">Тапсырма беру</button>
          </form>
          {work.map((w) => (
            <p key={w.id}>
              {all.find((l) => l.id === w.lesson)?.title} · {w.due}
            </p>
          ))}
        </>
      )}
      {p === "results" &&
        (rows.length ? (
          <>
            <button className="btn" onClick={() => csv([labels, ...values])}>
              CSV жүктеу
            </button>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {labels.map((n) => (
                      <th key={n}>{n}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {values.map((row, i) => (
                    <tr key={i}>
                      {row.map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>
            Нәтижелерді көру үшін сыныпқа оқушыларды қосып, тапсырма беріңіз.
          </p>
        ))}
      {p === "stats" &&
        (!work.length ? (
          <p>Әзірге тапсырма жоқ.</p>
        ) : (
          work.map((w) => {
            const scores = rows.filter(
                (r) => r.id === w.lesson && r.score != null,
              ),
              avg = scores.reduce((a, r) => a + r.score!, 0) / scores.length;
            return (
              <div className="stack box" key={w.id}>
                <h3>{all.find((l) => l.id === w.lesson)?.title}</h3>
                <p>
                  {scores.length} / {members.length} оқушы · Орташа баға{" "}
                  {scores.length ? Math.round(avg) + "%" : "—"}
                </p>
                <Meter value={avg || 0} />
              </div>
            );
          })
        ))}
    </>
  );
}
