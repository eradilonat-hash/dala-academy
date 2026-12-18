"use client";
import { useState } from "react";
import { SendHorizontal } from "lucide-react";
import { lessons } from "@/lib/lessons";
import { useDala, cloud } from "@/lib/store";
import { Grade } from "./auth";
const prompts = [
  "Маған тақырыпты түсіндір",
  "Тест құрастыр",
  "БЖБ-ға дайында",
  "Қателерімді түсіндір",
  "Қысқаша конспект жаса",
];
export function Assistant() {
  const { u, update } = useDala(),
    [grade, setGrade] = useState(u.grade),
    [id, select] = useState(u.last),
    [text, set] = useState(""),
    [busy, wait] = useState(false);
  const options = lessons.filter((x) => x.grade === grade),
    l = options.find((x) => x.id === id) ?? options[0];
  const remote = cloud && process.env.NEXT_PUBLIC_AI === "enabled";
  function local(input: string) {
    const questions = l.quiz.slice(0, 3);
    switch (prompts.indexOf(input)) {
      case 0:
        return l.body.join("\n\n");
      case 1:
        return (
          questions
            .map((q, i) => i + 1 + ". " + q.text + "\n" + q.options.join(" / "))
            .join("\n\n") +
          "\n\nЖауаптар · " +
          questions.map((q) => q.options[q.answer]).join(", ")
        );
      case 2:
        return (
          "Қайталауға арналған сұрақтар\n" +
          questions.map((q) => q.text).join("\n") +
          "\n\nЕсте сақта\n" +
          l.dates.map((d) => d.join(" — ")).join("\n")
        );
      case 3:
        return (
          u.results[l.id]?.errors.join("\n\n") ||
          "Бұл сабақта тіркелген қате жоқ."
        );
      case 4:
        return (
          l.dates.map((d) => d.join(" — ")).join("\n") +
          "\n\n" +
          l.terms.map((d) => d.join(" — ")).join("\n")
        );
    }
    const words = input.toLowerCase().match(/[\p{L}\d]{3,}/gu) || [];
    const matches = [l, ...lessons.filter((t) => t.id !== l.id)]
      .flatMap((t) =>
        [
          ...t.body,
          ...t.terms.map((k) => k.join(" — ")),
          ...t.dates.map((k) => k.join(" — ")),
        ].map((s) => ({
          s,
          title: t.title,
          weight: words.filter((w) => s.toLowerCase().includes(w.slice(0, 6)))
            .length,
        })),
      )
      .filter((v) => v.weight)
      .sort((a, b) => b.weight - a.weight);
    return (
      matches
        .slice(0, 3)
        .map((m) => m.title + " · " + m.s)
        .join("\n\n") ||
      "Сабақтардан сәйкес дерек табылмады. Мысалы, «эрозия» немесе «Ботай» деп іздеп көр."
    );
  }
  async function send(input: string) {
    if (!input.trim() || busy) return;
    wait(true);
    set("");
    let reply = local(input);
    if (remote && input !== prompts[3]) {
      try {
        const token = await (await import("@/lib/cloud")).token();
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({ input, id: l.id }),
        });
        if (!res.ok) throw Error();
        reply = (await res.json()).answer;
      } catch {
        reply = "AI қолжетімсіз. Жергілікті іздеу нәтижесі\n" + reply;
      }
    }
    update({ chat: [...u.chat, [l.title, input, reply]].slice(-30) });
    wait(false);
  }
  return (
    <>
      <h1>Dala AI</h1>
      <p>
        {remote
          ? "Сыртқы AI қызметі қосылған. Жеке деректеріңді жазба. Жауаптарды дереккөзбен салыстыр."
          : "Шектеулі режим. AI қосылмаған. Жауаптар жергілікті сабақтардан ізделеді."}
      </p>
      <div className="flow">
        <Grade value={grade} onChange={setGrade} />
        <select
          aria-label="Тақырып"
          value={l.id}
          onChange={(e) => select(e.target.value)}
        >
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
      </div>
      <div className="flow">
        {prompts.map((q) => (
          <button
            className="chip"
            key={q}
            disabled={busy}
            onClick={() => send(q)}
          >
            {q}
          </button>
        ))}
      </div>
      <div className="stack" aria-live="polite">
        {u.chat.map(([topic, q, a], i) => (
          <div key={i} className="stack">
            <b>
              {topic} · {q}
            </b>
            <p className="box" style={{ whiteSpace: "pre-wrap" }}>
              {a}
            </p>
          </div>
        ))}
        {busy && <p>Ізделуде…</p>}
      </div>
      <form
        className="chat"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input
          required
          maxLength={500}
          value={text}
          onChange={(e) => set(e.target.value)}
          aria-label="Сұрақ"
          placeholder="Сұрағыңды жаз"
        />
        <button className="btn" aria-label="Жіберу" disabled={busy}>
          <SendHorizontal />
        </button>
      </form>
      {u.chat.length > 0 && (
        <button
          className="chip"
          disabled={busy}
          onClick={() => update({ chat: [] })}
        >
          Хат алмасу тарихын тазарту
        </button>
      )}
    </>
  );
}
