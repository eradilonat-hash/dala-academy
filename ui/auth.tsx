"use client";
import { useState } from "react";
import Link from "next/link";
import { account, useDala, cloud } from "@/lib/store";
import { grades } from "@/lib/catalog";
import { Cover } from "./base";
import { useRouter } from "next/navigation";
export function Grade({
  value,
  onChange,
}: {
  value: number;
  onChange: (g: number) => void;
}) {
  return (
    <select
      aria-label="Сынып"
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    >
      {grades.map((g) => (
        <option key={g} value={g}>
          {g}-сынып
        </option>
      ))}
    </select>
  );
}
export function Auth({ register = false }: { register?: boolean }) {
  const { db, save, login } = useDala(),
    router = useRouter();
  const [name, set] = useState(""),
    [g, grade] = useState(5),
    [teacher, role] = useState(false),
    [msg, error] = useState("");
  function enter(id: string, t: boolean) {
    login(id);
    router.replace(t ? "/teacher" : "/dashboard");
  }
  function add(n: string, t: boolean) {
    const user = account(n, g, t ? "teacher" : "student", crypto.randomUUID());
    save({ users: [...db.users, user] });
    enter(user.id, t);
  }
  function demo(t: boolean) {
    const n = t ? "Демо мұғалім" : "Демо оқушы",
      a = db.users.find(
        (a) => a.name === n && a.role === (t ? "teacher" : "student"),
      );
    if (a) enter(a.id, t);
    else add(n, t);
  }
  return (
    <div className="feature auth">
      <div className="picture">
        <Cover id="hero" eager />
      </div>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (cloud) {
            try {
              const m = await import("@/lib/cloud");
              if (
                !(await m.auth(
                  register,
                  String(form.get("email")),
                  String(form.get("password")),
                  name,
                  g,
                ))
              )
                return error("Тіркелуді аяқтау үшін поштадағы сілтемені аш.");
              const [data, id] = await m.load();
              location.assign(
                data.users.find((x) => x.id === id)?.role === "student"
                  ? "/dashboard"
                  : "/teacher",
              );
            } catch {
              error(
                "Кіру сәтсіз аяқталды. Деректерді және растау хатын тексер.",
              );
            }
            return;
          }
          const a = db.users.find(
            (a) => a.name.toLowerCase() === name.trim().toLowerCase(),
          );
          if (register) {
            if (
              a ||
              ["Демо мұғалім", "Демо оқушы"].includes(name.trim()) ||
              name.trim().length < 2
            )
              return error("Басқа ат таңда. Кемі екі таңба қажет.");
            add(name.trim(), teacher);
          } else if (a) enter(a.id, a.role !== "student");
          else error("Бұл құрылғыда мұндай профиль жоқ. Алдымен тіркел.");
        }}
      >
        <h1>{register ? "Тіркелу" : "Кіру"}</h1>
        {!cloud && (
          <small>
            Демо режимі. Профильдер осы браузерде сақталады және құпиясөзсіз
            ашылады. Жеке деректеріңді енгізбе.
          </small>
        )}
        {register && !cloud && (
          <div className="tabs">
            {["Оқушы", "Мұғалім"].map((r, i) => (
              <button
                type="button"
                key={r}
                aria-pressed={teacher === !!i}
                onClick={() => role(!!i)}
              >
                {r}
              </button>
            ))}
          </div>
        )}
        {(register || !cloud) && (
          <label>
            Бүркеншік ат
            <input
              value={name}
              required
              maxLength={32}
              onChange={(e) => set(e.target.value)}
              list={register ? undefined : "accounts"}
            />
          </label>
        )}
        <datalist id="accounts">
          {db.users.slice(1).map((a) => (
            <option key={a.id}>{a.name}</option>
          ))}
        </datalist>
        {cloud && (
          <>
            <label>
              Электрондық пошта
              <input name="email" type="email" required />
            </label>
            <label>
              Құпиясөз
              <input name="password" type="password" required minLength={10} />
            </label>
          </>
        )}
        {register && !teacher && <Grade value={g} onChange={grade} />}
        {msg && <p role="alert">{msg}</p>}
        <div className="flow">
          <button className="btn">{register ? "Тіркелу" : "Кіру"}</button>
          <Link href={register ? "/login" : "/register"}>
            {register ? "Тіркелгім бар" : "Тіркелу"}
          </Link>
        </div>
        {!register && !cloud && (
          <div className="flow">
            <button type="button" className="chip" onClick={() => demo(false)}>
              Демо оқушы
            </button>
            <button type="button" className="chip" onClick={() => demo(true)}>
              Демо мұғалім
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
export function Profile() {
  const { db, u, save, update, login, toast } = useDala(),
    [code, set] = useState(""),
    router = useRouter();
  return (
    <>
      <h1>Баптаулар</h1>
      <form
        className="stack box"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const name = String(f.get("name")).trim();
          if (
            !cloud &&
            db.users.some(
              (a) =>
                a.id !== u.id && a.name.toLowerCase() === name.toLowerCase(),
            )
          )
            return toast("Бұл атты басқа оқушы таңдаған.");
          update({
            name: name || u.name,
            goal: Number(f.get("goal")),
            grade: Number(f.get("grade")),
          });
          toast("Сақталды");
        }}
      >
        <label>
          Бүркеншік ат
          <input name="name" defaultValue={u.name} maxLength={32} required />
        </label>
        <label>
          Сынып
          <select name="grade" defaultValue={u.grade}>
            {grades.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Күнделікті мақсат (XP)
          <input
            name="goal"
            type="number"
            min="10"
            max="500"
            defaultValue={u.goal}
            required
          />
        </label>
        <button className="btn">Сақтау</button>
      </form>
      {u.role === "student" && (
        <div className="stack box">
          <h3>Сыныпқа қосылу</h3>
          {u.id === "guest" ? (
            <Link href="/register">Алдымен тіркел</Link>
          ) : (
            <>
              <div>
                {db.groups
                  .filter((g) => g.members.includes(u.id))
                  .map((g) => (
                    <p key={g.id}>{g.name}</p>
                  ))}
              </div>
              <div className="flow">
                <input
                  aria-label="Сынып коды"
                  placeholder="Сынып коды"
                  value={code}
                  onChange={(e) => set(e.target.value.toUpperCase().trim())}
                />
                <button
                  className="btn"
                  onClick={async () => {
                    if (cloud) {
                      try {
                        await (await import("@/lib/cloud")).join(code);
                        location.reload();
                      } catch {
                        toast("Кодты тексер.");
                      }
                      return;
                    }
                    const group = db.groups.find((g) => g.id === code);
                    if (!group) return toast("Код табылмады.");
                    save({
                      groups: db.groups.map((g) =>
                        g === group
                          ? {
                              ...g,
                              members: Array.from(
                                new Set([...g.members, u.id]),
                              ),
                            }
                          : g,
                      ),
                    });
                    toast("Сыныпқа қосылдың");
                    set("");
                  }}
                >
                  Қосылу
                </button>
              </div>
            </>
          )}
        </div>
      )}
      <button
        className="chip"
        onClick={async () => {
          if (cloud) {
            await (await import("@/lib/cloud")).logout();
            location.assign("/");
            return;
          }
          login("guest");
          router.push("/");
        }}
      >
        Жүйеден шығу
      </button>
    </>
  );
}
