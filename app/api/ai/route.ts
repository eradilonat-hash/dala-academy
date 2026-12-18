import { createClient } from "@supabase/supabase-js";
import { lessons } from "@/lib/lessons";
const limits = new Map<string, number>();
export async function POST(req: Request) {
  const {
    DALA_AI_KEY: key,
    DALA_AI_URL: url,
    DALA_AI_MODEL: model,
    NEXT_PUBLIC_SUPABASE_URL: db,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
  } = process.env;
  if (
    !key ||
    !url?.startsWith("https://") ||
    !model ||
    !db ||
    !anon ||
    process.env.NEXT_PUBLIC_MODE !== "production" ||
    process.env.NEXT_PUBLIC_AI !== "enabled"
  )
    return new Response(null, { status: 503 });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 4096
  )
    return new Response(null, { status: 400 });
  const { data } = await createClient(db, anon).auth.getUser(
    req.headers.get("authorization")?.replace(/^Bearer /, "") || "",
  );
  if (!data.user) return new Response(null, { status: 401 });
  const id = data.user.id,
    now = Date.now();
  if ((limits.get(id) || 0) > now) return new Response(null, { status: 429 });
  limits.set(id, now + 4000);
  for (const [k, t] of limits) if (t < now) limits.delete(k);
  const body = await req.json().catch(() => null),
    l = lessons.find((t) => t.id === body?.id);
  if (!l || typeof body.input !== "string" || body.input.length > 500)
    return new Response(null, { status: 400 });
  try {
    const r = await fetch(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "Қазақстан тарихын қазақша түсіндір. Жеке мәліметтер сұрама. Осы сабақтағы деректерді ғана қолдан. Дерек жетпесе, оны айт. " +
              l.title +
              " " +
              l.body.join(" "),
          },
          { role: "user", content: body.input },
        ],
      }),
    });
    const answer = (await r.json()).choices?.[0]?.message?.content;
    if (!r.ok || typeof answer !== "string") throw Error();
    return Response.json({ answer: answer.slice(0, 5000) });
  } catch {
    return new Response(null, { status: 502 });
  }
}
