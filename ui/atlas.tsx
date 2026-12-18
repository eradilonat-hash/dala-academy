"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { geoConicConformal, geoPath, geoGraticule10 } from "d3-geo";
import { select } from "d3-selection";
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import { Plus, Minus, LocateFixed } from "lucide-react";
import { places, periodOf, periods } from "@/lib/places";
import { useDala } from "@/lib/store";
import { Cover, Go } from "./base";
const offsets = [
  [0, -26],
  [34, 37],
  [7, 63],
  [-51, 38],
  [-54, -18],
  [0, -25],
  [-26, 40],
  [-45, -46],
  [58, 33],
];
export default function Atlas({
  initial = 3,
  onPick,
}: {
  initial?: number;
  onPick?: (i: number) => void;
}) {
  const { award } = useDala(),
    [era, set] = useState(0),
    [focus, open] = useState(initial),
    [geo, load] = useState<GeoJSON.Geometry>(),
    [bad, error] = useState(false);
  const board = useRef<SVGSVGElement>(null),
    behavior = useRef<ZoomBehavior<SVGSVGElement, unknown>>(null),
    [view, transform] = useState(zoomIdentity);
  const [name, , , img, period, desc, task, lesson, url] = places[focus];
  const projection = useMemo(
    () =>
      geo &&
      geoConicConformal()
        .parallels([42, 53])
        .rotate([-67, 0])
        .fitExtent(
          [
            [38, 44],
            [962, 508],
          ],
          geo,
        ),
    [geo],
  );
  useEffect(() => {
    fetch("/kz.json")
      .then((r) => r.json())
      .then(load)
      .catch(() => error(true));
  }, []);
  useEffect(() => {
    if (!geo) return;
    const el = select(board.current!),
      z = zoom<SVGSVGElement, unknown>()
        .scaleExtent([1, 9])
        .translateExtent([
          [-100, -100],
          [1100, 700],
        ])
        .filter((e) => e.type !== "wheel" || e.ctrlKey)
        .on("zoom", (e) => transform(e.transform));
    behavior.current = z;
    el.call(z);
    return () => {
      el.on(".zoom", null);
    };
  }, [geo]);
  function zoomBy(f: number) {
    if (behavior.current && board.current) {
      const b = select(board.current);
      if (f) b.call(behavior.current.scaleBy, f);
      else b.call(behavior.current.transform, zoomIdentity);
    }
  }
  function pick(i: number) {
    if (onPick) {
      onPick(i);
      return;
    }
    open(i);
    award("place-" + i, 10);
  }
  const path = projection && geoPath(projection),
    mapPoints = places.map(([, x, y]) =>
      view.apply(projection?.([x, y]) || [0, 0]),
    );
  const visible = places
    .map((_, i) => i)
    .filter((i) => !era || periodOf[i] === era);
  return (
    <section className="stack">
      <div className={"atlas " + (onPick ? "playmap" : "")}>
        <div className="map">
          {path && geo ? (
            <>
              <svg
                ref={board}
                viewBox="0 0 1000 570"
                aria-label="Қазақстанның қазіргі картасы"
              >
                <g transform={view.toString()}>
                  <path
                    d={path(geoGraticule10())!}
                    stroke="#95896755"
                    fill="none"
                  />
                  <path
                    fill="#b7ba92"
                    stroke="#666444"
                    strokeWidth="2"
                    d={path(geo)!}
                  />
                </g>
                {!onPick && (era === 0 || era === 3) && (
                  <polyline
                    key={era}
                    points={[5, 4, 3, 2]
                      .map((i) => mapPoints[i].join(","))
                      .join(" ")}
                    pathLength="1"
                    fill="none"
                    stroke="#9e522f"
                    strokeWidth={3}
                    className="route"
                  />
                )}
                {visible.map((i) => {
                  const [x, y] = mapPoints[i],
                    [dx, dy] = offsets[i],
                    selected = !onPick && focus === i;
                  return (
                    <g
                      className="marker"
                      key={i}
                      role="button"
                      tabIndex={0}
                      onClick={() => pick(i)}
                      aria-label={onPick ? "Нүкте " + (i + 1) : places[i][0]}
                      onKeyDown={(e) => {
                        if (["Enter", " "].includes(e.key)) {
                          e.preventDefault();
                          pick(i);
                        }
                      }}
                      transform={"translate(" + x + " " + y + ")"}
                    >
                      <path
                        d={"M0,0L" + dx + " " + dy}
                        stroke="transparent"
                        strokeWidth="18"
                      />
                      <path
                        d={"M0,0L" + dx + " " + dy}
                        stroke="#483a1b"
                        strokeWidth="2"
                      />
                      <circle r="6" fill="#8e491c" />
                      <g transform={"translate(" + dx + " " + dy + ")"}>
                        <rect
                          x={onPick ? -20 : -places[i][0].length * 6 - 10}
                          y="-19"
                          width={onPick ? 40 : places[i][0].length * 12 + 20}
                          height="38"
                          rx="9"
                          fill={selected ? "#893e24" : "#123d32"}
                        />
                        <text
                          textAnchor="middle"
                          y="7"
                          fontSize="20"
                          fill="white"
                        >
                          {onPick ? i + 1 : places[i][0]}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
              <div className="zoom">
                {[
                  [2, Plus, "Жақындату"],
                  [0.5, Minus, "Алыстату"],
                  [0, LocateFixed, "Бастапқы көрініс"],
                ].map((row) => {
                  const [v, Icon, label] = row as [number, typeof Plus, string];
                  return (
                    <button
                      key={v}
                      className="chip"
                      aria-label={label}
                      onClick={() => zoomBy(v)}
                    >
                      <Icon size={18} />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p>
              {bad ? "Карта жүктелмеді. Бетті жаңарт." : "Карта жүктелуде…"}
            </p>
          )}
        </div>
        {!onPick && (
          <div className="stack info" key={focus}>
            <div className="picture">
              <Cover id={img} />
            </div>
            <small>
              {period} ·{" "}
              <a target="_blank" rel="noreferrer" href={url}>
                Координаталар
              </a>
            </small>
            <h3>{name}</h3>
            <p>{desc}</p>
            <p>
              <b>Тапсырма</b> · {task}
            </p>
            <Go href={"/lesson/" + lesson}>Сабаққа өту</Go>
          </div>
        )}
      </div>
      {!onPick ? (
        <>
          <div className="tabs periods">
            {periods.map((s, i) => (
              <button
                key={s}
                aria-pressed={i === era}
                onClick={() => {
                  set(i);
                  open(i ? periodOf.indexOf(i) : 3);
                  zoomBy(0);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flow">
            {visible.map((i) => (
              <button className="chip" key={i} onClick={() => pick(i)}>
                {places[i][0]}
              </button>
            ))}
          </div>
          <small>
            Қазақстанның қазіргі шекарасы ·{" "}
            <a href="https://www.naturalearthdata.com/">Natural Earth</a>. Сызық
            қалаларды байланыстыратын шартты оқу бағытын көрсетеді. Суреттер —
            көркем нұсқалар.
          </small>
        </>
      ) : (
        <div className="flow">
          {visible.map((i) => (
            <button key={i} className="chip" onClick={() => pick(i)}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
