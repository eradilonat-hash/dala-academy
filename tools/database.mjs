import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const user = (n) => "00000000-0000-4000-8000-00000000000" + n;
await db.exec(`create role anon;create role authenticated;create schema auth;grant usage on schema auth to authenticated;
create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid',true)::uuid$$;
create table auth.users(id uuid primary key,raw_user_meta_data jsonb);`);
await db.exec(readFileSync("supabase/migrations/001_dala.sql", "utf8"));
for (let n = 1; n <= 4; n++)
  await db.query("insert into auth.users values($1,$2)", [
    user(n),
    { name: "User" + n, role: "admin" },
  ]);
await db.exec(
  "update profiles set role='teacher' where id in ('" +
    user(1) +
    "','" +
    user(4) +
    "');set role authenticated;",
);
const act = (n) => db.exec("set test.uid='" + user(n) + "';");
async function count(t, n) {
  assert.equal(
    (await db.query("select count(*)::int as n from " + t)).rows[0].n,
    n,
  );
}
await act(1);
await db.exec(`insert into classes values('ABCDEF123456',auth.uid(),'5 А');
insert into materials values('${user(1)}',auth.uid(),'{}');
insert into assignments values(gen_random_uuid(),'ABCDEF123456','${user(1)}',current_date);`);
await act(2);
await count("classes", 0);
await count("materials", 0);
await assert.rejects(db.exec("update profiles set role='admin'"));
await assert.rejects(
  db.exec("insert into classes values('001234567890',auth.uid(),'x')"),
);
await db.exec(
  `select join_class('ABCDEF123456');insert into learning values(auth.uid(),'{"chat":"secret"}');insert into results values(auth.uid(),'${user(1)}',90,current_date),(auth.uid(),'private',40,current_date);`,
);
await count("classes", 1);
await count("materials", 1);
await act(3);
await count("profiles", 1);
await count("results", 0);
await count("learning", 0);
await db.exec("select join_class('ABCDEF123456')");
await count("profiles", 1);
await count("memberships", 1);
await act(1);
await count("profiles", 3);
await count("learning", 0);
await count("results", 1);
await count("memberships", 2);
await act(4);
await count("profiles", 1);
await count("classes", 0);
await count("results", 0);
await count("memberships", 0);
await db.close();
console.log("RLS checks passed");
