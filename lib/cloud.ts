import { createClient } from "@supabase/supabase-js";
import { empty, account, type Patch, type DB } from "./store";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
export async function token() {
  return (await supabase.auth.getSession()).data.session?.access_token;
}
export async function auth(
  register: boolean,
  email: string,
  password: string,
  name: string,
  grade: number,
) {
  const { data, error } = register
    ? await supabase.auth.signUp({
        email,
        password,
        options: { data: { name, grade } },
      })
    : await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return !!data.session;
}
export async function join(code: string) {
  const { error } = await supabase.rpc("join_class", { code });
  if (error) throw error;
}
export async function logout() {
  await queue;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
export async function load(): Promise<[DB, string]> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return [empty, "guest"];
  const id = session.user.id;
  async function rows(t: string) {
    const { data, error } = await supabase.from(t).select("*");
    if (error) throw error;
    return data;
  }
  const [profiles, progress, classes, members, materials, work, results] =
    await Promise.all(
      [
        "profiles",
        "learning",
        "classes",
        "memberships",
        "materials",
        "assignments",
        "results",
      ].map(rows),
    );
  if (!profiles.some((p) => p.id === id)) throw Error("Missing profile");
  const users = profiles.map((p) => {
    const a = account(p.name, p.grade, p.role, p.id);
    if (p.id === id) {
      const saved = progress.find((s) => s.id === id)?.data;
      if (saved)
        Object.assign(a, {
          last: saved.last,
          goal: saved.goal,
          video: saved.video,
          days: saved.days,
          points: saved.points,
          chat: saved.chat,
          results: saved.results,
        });
    }
    for (const r of results.filter((r) => r.student === p.id))
      a.results[r.lesson] = {
        score: r.score,
        errors: a.results[r.lesson]?.errors ?? [],
        date: r.day,
      };
    return a;
  });
  return [
    {
      users,
      custom: materials.map((m) => ({ ...m.data, id: m.id, owner: m.owner })),
      groups: classes.map((c) => ({
        ...c,
        members: members
          .filter((m) => m.class_id === c.id)
          .map((m) => m.student),
      })),
      work: work.map((w) => ({ ...w, group: w.class_id })),
    },
    id,
  ];
}
let queue = Promise.resolve();
export function sync(patch: Patch, old: DB, id: string) {
  const pending = queue.then(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user.id !== id) throw Error("Session changed");
    const a = patch.users?.find((x) => x.id === id),
      prev = old.users.find((x) => x.id === id);
    if (a && prev) {
      if (a.name !== prev.name || a.grade !== prev.grade)
        await supabase
          .from("profiles")
          .update({ name: a.name, grade: a.grade })
          .eq("id", id)
          .throwOnError();
      const { last, goal, video, days, points, chat, results } = a;
      await supabase
        .from("learning")
        .upsert({
          id,
          data: { last, goal, video, days, points, chat, results },
        })
        .throwOnError();
      for (const [lesson, r] of Object.entries(results))
        if (prev.results[lesson] !== r)
          await supabase
            .from("results")
            .upsert({ student: id, lesson, score: r.score, day: r.date })
            .throwOnError();
    }
    for (const g of patch.groups || [])
      if (!old.groups.includes(g))
        await supabase
          .from("classes")
          .insert({ id: g.id, owner: id, name: g.name })
          .throwOnError();
    for (const m of patch.custom || [])
      if (!old.custom.includes(m))
        await supabase
          .from("materials")
          .upsert({ id: m.id, owner: id, data: m })
          .throwOnError();
    for (const w of patch.work || [])
      if (!old.work.includes(w))
        await supabase
          .from("assignments")
          .insert({ id: w.id, class_id: w.group, lesson: w.lesson, due: w.due })
          .throwOnError();
  });
  queue = pending.catch(() => {});
  return pending;
}
