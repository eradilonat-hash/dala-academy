"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import type { Lesson } from "./catalog";
export type Result = { score: number; errors: string[]; date: string };
export type Account = {
  id: string;
  name: string;
  grade: number;
  role: "student" | "teacher" | "admin";
  goal: number;
  last: string;
  video: Record<string, number>;
  points: Record<string, number>;
  results: Record<string, Result>;
  days: Record<string, number>;
  chat: string[][];
};
export type Group = {
  id: string;
  owner: string;
  name: string;
  members: string[];
};
export type Assignment = {
  id: string;
  group: string;
  lesson: string;
  due: string;
};
export type DB = {
  users: Account[];
  groups: Group[];
  work: Assignment[];
  custom: (Lesson & { owner: string })[];
};
export const account = (
  name: string,
  grade = 5,
  role: Account["role"] = "student",
  id = "guest",
): Account => ({
  id,
  name,
  grade,
  role,
  last: "",
  goal: 50,
  video: {},
  points: {},
  results: {},
  days: {},
  chat: [],
});
export const empty: DB = {
  users: [account("Саяхатшы")],
  groups: [],
  work: [],
  custom: [],
};
export function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}
export const total = (u: Account) =>
  Object.values(u.points).reduce((a, b) => a + b, 0);
export function streak(u: Account) {
  let n = 0;
  const start = date() in u.days ? 0 : 1;
  while (date(-n - start) in u.days) n++;
  return n;
}
export function longest(a: Account) {
  let max = 0,
    prev = 0,
    n = 0;
  for (const d of Object.keys(a.days).sort()) {
    const t = Date.parse(d);
    n = t - prev === 86400000 ? n + 1 : 1;
    prev = t;
    max = Math.max(max, n);
  }
  return max;
}
export const levels = [
  "Саяхатшы",
  "Ізденуші",
  "Зерттеуші",
  "Археолог",
  "Шежіреші",
  "Тарихшы",
  "Ғалым",
  "Ғұлама",
];
export const thresholds = [0, 250, 750, 1500, 3000, 5000, 8000, 12000];
export const level = (u: Account) =>
  thresholds.filter((x) => total(u) >= x).length - 1;
export const done = (u: Account, id: string) =>
  (u.results[id]?.score ?? 0) >= 60;
export const cloud = process.env.NEXT_PUBLIC_MODE === "production";
export type Patch = Partial<DB>;
function useModel() {
  const [db, set] = useState(empty),
    current = useRef(empty),
    [id, select] = useState("guest"),
    [ready, loaded] = useState(false),
    [notice, toast] = useState("");
  const u = db.users.find((a) => a.id === id) ?? db.users[0];
  useEffect(() => {
    let active = true;
    async function read() {
      try {
        const [data, uid]: [DB, string] = cloud
          ? await (await import("./cloud")).load()
          : [
              JSON.parse(localStorage.getItem("dala3") || "null") ?? empty,
              localStorage.getItem("dalaId") || "guest",
            ];
        if (active) {
          current.current = data;
          set(data);
          select(uid);
        }
      } catch {
        toast("Деректер жүктелмеді. Байланысты тексер.");
      } finally {
        if (active) loaded(true);
      }
    }
    read();
    addEventListener("storage", read);
    return () => {
      active = false;
      removeEventListener("storage", read);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => toast(""), 3500);
    return () => clearTimeout(t);
  }, [notice]);
  function save(patch: Patch) {
    const previous = current.current,
      next = { ...previous, ...patch };
    if (!cloud) {
      try {
        localStorage.setItem("dala3", JSON.stringify(next));
      } catch {
        toast("Жад толды. Өзгеріс сақталмады.");
        return;
      }
    } else if (id !== "guest")
      import("./cloud")
        .then((m) => m.sync(patch, previous, id))
        .catch(() => toast("Серверге сақталмады. Байланысты тексер."));
    current.current = next;
    set(next);
  }
  function update(p: Partial<Account>) {
    save({
      users: current.current.users.map((a) =>
        a.id === u.id ? { ...a, ...p } : a,
      ),
    });
  }
  function login(uid: string) {
    if (!cloud) localStorage.setItem("dalaId", uid);
    select(uid);
  }
  function award(key: string, xp: number, result?: Result) {
    const a = current.current.users.find((x) => x.id === u.id)!;
    const gain = Math.max(0, xp - (a.points[key] || 0)),
      today = date(),
      points = { ...a.points, [key]: (a.points[key] || 0) + gain };
    if (result && (key.startsWith("game-") || result.score >= 60))
      points[(key.startsWith("game-") ? "play:" : "learn:") + today] = 0;
    const daily = "daily:" + today;
    const bonus =
      "play:" + today in points && "learn:" + today in points && !points[daily]
        ? 50
        : 0;
    if (bonus) points[daily] = bonus;
    const results = { ...a.results };
    if (result && (!results[key] || result.score >= results[key].score))
      results[key] = result;
    update({
      points,
      days: { ...a.days, [today]: (a.days[today] || 0) + gain + bonus },
      results,
    });
    if (gain + bonus)
      toast(
        "Жарайсың! +" +
          (gain + bonus) +
          " XP" +
          (bonus ? " · Күндік тапсырма орындалды" : ""),
      );
  }
  return { db, u, ready, notice, toast, save, update, login, award };
}
const Context = createContext<ReturnType<typeof useModel> | null>(null);
export function Provider({ children }: { children: React.ReactNode }) {
  const model = useModel();
  return (
    <Context.Provider value={model}>
      {children}
      {model.notice && (
        <div key={model.notice} className="toast" role="status">
          {model.notice}
        </div>
      )}
    </Context.Provider>
  );
}
export function useDala() {
  return useContext(Context)!;
}
