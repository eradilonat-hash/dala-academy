"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  X,
  BookOpen,
  House,
  Settings,
  Gamepad2,
  Map,
  Library,
  Clapperboard,
  Trophy,
  MessagesSquare,
  School,
  ChartColumn,
  ListChecks,
  Users,
  NotebookPen,
  FileText,
} from "lucide-react";
import { useDala, cloud } from "@/lib/store";
import { Go } from "./base";
const student = [
  ["/dashboard", "Шолу", House],
  ["/courses", "Менің сабақтарым", BookOpen],
  ["/videos", "Бейнесабақтар", Clapperboard],
  ["/map", "Тарихи карта", Map],
  ["/games", "Ойындар", Gamepad2],
  ["/achievements", "Жетістіктер", Trophy],
  ["/library", "Кітапхана", Library],
  ["/ai", "Dala AI", MessagesSquare],
  ["/profile", "Баптаулар", Settings],
] as const;
const teacher = [
  ["/teacher", "Шолу", House],
  ["/teacher/classes", "Менің сыныптарым", School],
  ["/teacher/students", "Оқушылар", Users],
  ["/teacher/lessons", "Сабақтар", BookOpen],
  ["/teacher/work", "Үй тапсырмасы", FileText],
  ["/teacher/tests", "Тест құрастыру", NotebookPen],
  ["/teacher/results", "Нәтижелер", ListChecks],
  ["/teacher/stats", "Статистика", ChartColumn],
  ["/profile", "Баптаулар", Settings],
] as const;
export function Shell({
  children,
  side = false,
}: {
  children: React.ReactNode;
  side?: boolean;
}) {
  const p = usePathname(),
    { ready, u } = useDala(),
    staff = p.startsWith("/teacher"),
    items =
      staff || (p === "/profile" && u.role !== "student") ? teacher : student;
  const [more, set] = useState(false);
  const denied =
    (staff && u.role === "student") || (cloud && side && u.id === "guest");
  return (
    <main id="main" className={"wrap page " + (side && !denied ? "panel" : "")}>
      {!ready ? (
        <p>Жүктелуде…</p>
      ) : denied ? (
        <div className="stack">
          <h1>{staff ? "Мұғалім кабинеті" : "Жеке кабинет"}</h1>
          <p>
            {staff
              ? "Мұғалім тіркелгісімен кіріңіз."
              : "Оқу барысын сақтау үшін жүйеге кір."}
          </p>
          <Go href="/login">Кіру</Go>
        </div>
      ) : (
        <>
          {side && (
            <aside
              onKeyDown={(e) => {
                if (e.key === "Escape") set(false);
              }}
              className={more ? "sidebar expanded" : "sidebar"}
              aria-label="Кабинет мәзірі"
            >
              {items.map(([url, label, Icon]) => (
                <Link
                  key={url}
                  href={url}
                  aria-current={url === p ? "page" : undefined}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                  <span className="brief">{label.replace("Менің ", "")}</span>
                </Link>
              ))}
              <button
                className="more"
                onClick={() => set(!more)}
                aria-expanded={more}
              >
                {more ? <X size={20} /> : <Menu size={20} />}
                {more ? "Жабу" : "Мәзір"}
              </button>
            </aside>
          )}
          <div className="stack workspace">{children}</div>
        </>
      )}
    </main>
  );
}
