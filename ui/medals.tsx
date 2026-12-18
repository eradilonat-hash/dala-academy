"use client";
import {
  useDala,
  thresholds,
  level,
  levels,
  longest,
  streak,
  total,
  date,
  done,
  type Account,
} from "@/lib/store";
import { games } from "@/lib/catalog";
import { Meter } from "./base";
import {
  Compass,
  BookOpen,
  Wheat,
  Flame,
  MapPinned,
  Star,
  Crown,
  Mountain,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
export function honors(u: Account) {
  const count = Object.keys(u.results).filter(
    (k) => !k.startsWith("game-") && done(u, k),
  ).length;
  return [
    ["Алғашқы қадам", "Бір сабақты аяқта", count >= 1, Compass],
    ["Тарих білгірі", "Үш сабақты аяқта", count >= 3, BookOpen],
    [
      "Дала зерттеушісі",
      "Шаруашылықты басқар",
      !!u.results["game-farm"],
      Wheat,
    ],
    ["Жеті күн қатарынан", "Жеті күн үзбей оқ", longest(u) >= 7, Flame],
    [
      "Картограф",
      "Жеті орынды зертте",
      Object.keys(u.points).filter((k) => k.startsWith("place-")).length >= 7,
      MapPinned,
    ],
    [
      "Мінсіз нәтиже",
      "100% жина",
      Object.values(u.results).some((r) => r.score === 100),
      Star,
    ],
    ["Алтын адам", "Сақтар сабағын аяқта", done(u, "saka"), Crown],
    [
      "Ұлы дала шебері",
      "Төрт ойында кемінде 60% жина",
      games.every(([id]) => done(u, "game-" + id)),
      Mountain,
    ],
  ] as const;
}
export function MedalNotice() {
  const { u, ready } = useDala(),
    prev = useRef<Account | null>(null),
    [title, set] = useState("");
  useEffect(() => {
    if (!ready) return;
    if (prev.current?.id === u.id) {
      const old = honors(prev.current);
      const earned = honors(u).filter((v, i) => v[2] && !old[i][2]);
      if (earned.length) set(earned.map((v) => v[0]).join(" · "));
    }
    prev.current = u;
  }, [u, ready]);
  useEffect(() => {
    if (title) {
      const t = setTimeout(() => set(""), 3400);
      return () => clearTimeout(t);
    }
  }, [title]);
  return title ? (
    <div role="status" className="medal-pop">
      <Star fill="#f8cd73" /> {title}
    </div>
  ) : null;
}
export function Medals({
  compact = false,
  recent = false,
}: {
  compact?: boolean;
  recent?: boolean;
}) {
  const { u } = useDala(),
    rank = level(u),
    xp = total(u),
    goal = thresholds[rank + 1],
    reduce = useReducedMotion();
  const list = honors(u)
    .filter((x) => !recent || x[2])
    .slice(0, recent ? 3 : compact ? 4 : 8);
  return (
    <div className="stack">
      {!recent && (
        <>
          <div className="between">
            <h3>
              {levels[rank]} · {xp} XP
            </h3>
            {goal && (
              <p>
                Келесі деңгей — {levels[rank + 1]} · {goal} XP
              </p>
            )}
          </div>
          <Meter
            value={
              goal
                ? ((xp - thresholds[rank]) * 100) / (goal - thresholds[rank])
                : 100
            }
          />
        </>
      )}
      <div className="tiles medals">
        {list.map(([name, desc, ok, Icon], i) => (
          <motion.div
            key={name}
            initial={reduce || !ok ? false : { scale: 0.88, rotateY: 75 }}
            whileInView={{ scale: 1, rotateY: 0 }}
            transition={{ duration: 0.5, delay: i * 0.035 }}
            viewport={{ once: true }}
          >
            <svg
              className={ok || compact ? "" : "locked"}
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <path
                fill={["#123d32", "#385660", "#88452e", "#3f5940"][i % 4]}
                stroke="#b88b43"
                strokeWidth="3"
                d="M60 3 80 13 100 16 105 37 117 60 105 83 100 104 80 107 60 117 40 107 20 104 15 83 3 60 15 37 20 16 40 13Z"
              />
              <g stroke="#f6d898" fill="none">
                <circle cx="60" cy="60" r="37" />
                {Array.from({ length: 12 }, (_, j) => (
                  <path
                    key={j}
                    transform={"rotate(" + j * 30 + " 60 60)"}
                    d="M60 9 64 14 60 19 56 14Z M51 20Q48 12 54 14"
                    strokeWidth="1.8"
                  />
                ))}
                <Icon
                  color="#ffe29d"
                  x="38"
                  y="38"
                  width="44"
                  height="44"
                  strokeWidth={1.5}
                />
              </g>
            </svg>
            <b>{name}</b>
            <small>{ok ? "Иелендің" : desc}</small>
          </motion.div>
        ))}
      </div>
      {!list.length && <p>Алғашқы медаліңді алу үшін бір сабақты аяқта.</p>}
      {!compact && !recent && (
        <>
          <h3>Бүгінгі тапсырмалар</h3>
          <p>Екі тапсырманы да орындап, күніне бір рет қосымша 50 XP ал.</p>
          <p>
            {u.days[date()] || 0} / {u.goal} XP · {streak(u)} күн қатарынан
          </p>
          <Meter value={((u.days[date()] || 0) * 100) / u.goal} />
          {["Кез келген сабақты аяқта", "Бір ойынды аяқта"].map((t, i) => (
            <Link className="row" href={i ? "/games" : "/courses"} key={i}>
              {t} ·{" "}
              {(i ? "play:" : "learn:") + date() in u.points
                ? "Орындалды"
                : "Бастау"}
            </Link>
          ))}
          <h3>Деңгейлер</h3>
          {levels.map((s, i) => (
            <p key={s}>
              {s} · {thresholds[i]} XP
            </p>
          ))}
        </>
      )}
    </div>
  );
}
