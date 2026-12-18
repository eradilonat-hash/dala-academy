"use client";
import { useState } from "react";
import { Meter } from "./base";
import { Tractor } from "lucide-react";
const names = [
  "Астық өндірісі",
  "Топырақ құнарлылығы",
  "Жайылым көлемі",
  "Халықтың жағдайы",
  "Экологиялық жағдай",
];
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export function Farm({ end }: { end: (score: number, why: string[]) => void }) {
  const [stats, set] = useState([40, 90, 60, 65, 85]),
    [r, next] = useState(1),
    [land, choose] = useState(45),
    [safe, protect] = useState(true),
    [journal, log] = useState<string[]>([]);
  const [grain, soil, , people, eco] = stats;
  function apply() {
    const loss = (land - 34) * 0.38 + (r === 3 ? 8 : 0) - (safe ? 13 : 0),
      food = clamp(
        ((land * soil) / 75) * (safe ? 0.91 : 1) * (r === 3 ? 0.78 : 1),
      );
    const values = [
      food,
      soil - loss,
      100 - land,
      people + (Math.min(70, food) - 36) * 0.42 - (land > 68 ? 12 : 0),
      eco - loss * 0.9 - (land > 70 ? 5 : 0),
    ].map(clamp);
    const notes = [
      ...journal,
      r +
        "-жыл · " +
        land +
        "% егістік. " +
        (safe
          ? "Қорғаныш белдеуі желдің әсерін әлсіретті. "
          : "Ашық алқапқа жел тікелей әсер етті. ") +
        (values[1] < soil
          ? "Топырақ құнарлылығы төмендеді. "
          : "Құнарлылық сақталды. ") +
        (food < 35
          ? "Астық аз жиналды. "
          : land > 68
            ? "Жайылым тарылды. "
            : "Астық пен жайылымның арақатынасы қолайлы. "),
    ];
    set(values);
    log(notes);
    next(r + 1);
  }
  return (
    <>
      <p>
        Шартты модель · Төрт жылға жер бөл. Астық та, жайылым да қажет. Желден
        қорғайтын орман белдеуі егіс орнын аздап қысқартып, топырақты сақтайды.
      </p>
      <div
        className="farm"
        role="img"
        aria-label={"Егістік " + land + " пайыз"}
      >
        <div className="crops" style={{ width: land + "%" }} />
        <div
          className="soil"
          style={{ opacity: Math.max(0, (90 - soil) / 80) }}
        />
        {safe && <div className="trees" style={{ left: land + "%" }} />}
        <div className="road">
          <Tractor size={40} />
        </div>
      </div>
      <div className="indicators">
        {stats.map((n, i) => (
          <div key={i}>
            <small>{names[i]}</small>
            <b>{n}</b>
            <Meter value={n} />
          </div>
        ))}
      </div>
      {r <= 4 ? (
        <>
          <h3>
            {r}-жыл ·{" "}
            {
              [
                "Алғашқы егіс",
                "Егістікті кеңейту",
                "Қуаңшылық пен жел",
                "Соңғы өнім",
              ][r - 1]
            }
          </h3>
          <label>
            Егістік {land}% · Жайылым {100 - land}%
            <input
              type="range"
              min="15"
              max="90"
              step="5"
              value={land}
              onChange={(e) => choose(+e.target.value)}
            />
          </label>
          <label className="flow">
            <input
              type="checkbox"
              checked={safe}
              onChange={() => protect(!safe)}
            />
            Орман белдеуін сақтау
          </label>
          <button className="btn" onClick={apply}>
            Жылды аяқтау
          </button>
        </>
      ) : (
        <button
          className="btn"
          onClick={() =>
            end(clamp((grain + soil + stats[2] + people + eco) / 5), [
              ...journal,
              "Баға бес көрсеткіштің орташа мәнінен алынды. Тарихта Қазақстан 1956 жылы бір миллиард пұт астық тапсырды. Тың игеру жылдары 9 млн гектар жер эрозияға ұшырады. Мұндағы ұпайлар тарихи өлшем емес.",
            ])
          }
        >
          Нәтижені көру
        </button>
      )}
      <p role="status">{journal.at(-1)}</p>
    </>
  );
}
