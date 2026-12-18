"use client";
import { useState, useRef } from "react";
import { games } from "@/lib/catalog";
import { question as q } from "@/lib/lessons";
import { date, useDala } from "@/lib/store";
import { places } from "@/lib/places";
import { Quiz } from "./lesson";
import { ArrowDown, ArrowUp, GripVertical, RotateCcw } from "lucide-react";
import { Go, Meter } from "./base";
import Atlas from "./atlas";
import { Farm } from "./farm";
type End = (score: number, why: string[]) => void;
const events = [
  ["552", "Түрік қағанаты құрылды"],
  ["1465–1466", "Қазақ хандығы құрылды"],
  ["1917", "Алаш автономиясы мәселесі көтерілді"],
  ["1954", "Тың игеру басталды"],
  ["1956", "Қазақстан бір миллиард пұт астық тапсырды"],
];
function Timeline({ end }: { end: End }) {
  const [list, set] = useState([3, 1, 4, 0, 2]),
    from = useRef(-1);
  function move(i: number, j: number) {
    if (j < 0 || i < 0 || j >= list.length) return;
    const next = [...list];
    next.splice(j, 0, next.splice(i, 1)[0]);
    set(next);
  }
  return (
    <>
      <p>Ең ерте оқиғадан баста. Жолды сүйре немесе көрсеткілермен жылжыт.</p>
      <div>
        {list.map((n, i) => (
          <div
            className="row sort"
            key={n}
            data-index={i}
            draggable
            onDragStart={() => (from.current = i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(from.current, i);
            }}
          >
            <span
              className="handle"
              onPointerDown={(e) => {
                from.current = i;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                const el = document
                  .elementFromPoint(e.clientX, e.clientY)
                  ?.closest<HTMLElement>("[data-index]");
                if (el) move(from.current, Number(el.dataset.index));
              }}
            >
              <GripVertical />
            </span>
            {events[n][1]}
            <button
              className="chip"
              aria-label="Жоғары"
              disabled={!i}
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp size={17} />
            </button>
            <button
              className="chip"
              aria-label="Төмен"
              disabled={i === list.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown size={17} />
            </button>
          </div>
        ))}
      </div>
      <button
        className="btn"
        onClick={() =>
          end(
            list.filter((n, i) => n === i).length * 20,
            events.map(
              ([year, t], i) =>
                (list[i] === i ? "Дұрыс" : "Дұрыс орны — " + (i + 1)) +
                " · " +
                year +
                " · " +
                t,
            ),
          )
        }
      >
        Тексеру
      </button>
    </>
  );
}
const who = [
  q(
    "Геродоттың жазуынша, мен массагеттерді басқардым. Парсы патшасы Кирмен шайқастым. Мен кіммін?",
    "Томирис",
    "Жәнібек",
    "Бумын",
    "Геродот Кирге қарсы тұрған массагет патшайымын Томирис деп атайды.",
  ),
  q(
    "552 жылы жужандарды жеңіп, қаған атандым. Мен кіммін?",
    "Бумын",
    "Керей",
    "Әлихан Бөкейхан",
    "Бұл жеңіс Түрік қағанатының тарихын бастады.",
  ),
  q(
    "Керей ханмен бірге Жетісуға көшіп, Қазақ хандығының негізін қаладым.",
    "Жәнібек",
    "Томирис",
    "Бумын",
    "Керей мен Жәнібек қазақ тайпаларын біріктірді.",
  ),
  q(
    "Есік қорғанын зерттеген археологиялық экспедицияға жетекшілік еттім.",
    "Кемел Ақышев",
    "Әлихан Бөкейхан",
    "Хасан Алпысбаев",
    "Алтын адам Кемел Ақышев бастаған экспедиция кезінде табылды.",
  ),
];
function Find({ end }: { end: End }) {
  const [i, next] = useState(0),
    [pick, set] = useState(-1),
    [notes, save] = useState<string[]>([]),
    target = [3, 1, 5, 0, 2, 4][i];
  const wrong = pick !== target;
  return (
    <>
      <h3>
        {i + 1} / 6 · {places[target][0]}
      </h3>
      <p>Картадан қажетті нүктені таңда немесе оның нөмірін бас.</p>
      <Atlas
        onPick={(n) => {
          if (pick < 0) set(n);
        }}
      />
      {pick >= 0 && (
        <div className="box stack">
          <b>
            {wrong
              ? "Қате. Бұл — " +
                places[pick][0] +
                ". Дұрыс нүкте — " +
                (target + 1)
              : "Дұрыс!"}
          </b>
          <p>{places[target][5]}</p>
          <button
            className="btn"
            onClick={() => {
              const list = wrong
                ? [
                    ...notes,
                    places[target][0] +
                      " — " +
                      (target + 1) +
                      ". " +
                      places[target][5],
                  ]
                : notes;
              if (i === 5) end(Math.round(((6 - list.length) / 6) * 100), list);
              else {
                save(list);
                set(-1);
                next(i + 1);
              }
            }}
          >
            {i === 5 ? "Нәтиже" : "Келесі орын"}
          </button>
        </div>
      )}
    </>
  );
}
export function Game({ id }: { id: string }) {
  const game = games.find((g) => g[0] === id),
    { award } = useDala(),
    [result, set] = useState<{ score: number; why: string[] } | null>(null);
  if (!game) return <Go href="/games">Ойындарды ашу</Go>;
  const end: End = (score, why) => {
    set({ score, why });
    award("game-" + id, Math.round(score * 0.8), {
      date: date(),
      score,
      errors: score < 100 ? why : [],
    });
  };
  return (
    <>
      <h1>{game[1]}</h1>
      {result ? (
        <div className="box stack">
          <h3>Нәтижең — {result.score} / 100</h3>
          <Meter value={result.score} />
          <small>
            Үздік нәтижеңе қарай 80 XP-ге дейін беріледі. Қайталағанда тек өсім
            есептеледі.
          </small>
          {result.why.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          <div className="flow">
            <button className="btn" onClick={() => set(null)}>
              <RotateCcw size={18} />
              Қайта ойнау
            </button>
            <Go href="/games">Ойындар</Go>
          </div>
        </div>
      ) : id === "timeline" ? (
        <Timeline end={end} />
      ) : id === "atlas" ? (
        <Find end={end} />
      ) : id === "farm" ? (
        <Farm end={end} />
      ) : (
        <>
          <p>Әр сипаттамаға сәйкес келетін тарихи тұлғаны таңда.</p>
          <Quiz items={who} end={end} />
        </>
      )}
    </>
  );
}
