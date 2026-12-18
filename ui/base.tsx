"use client";
import { useDala } from "@/lib/store";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { UserRound, Menu, X, ArrowRight } from "lucide-react";
export const nav = [
  ["/", "Басты бет"],
  ["/courses", "Сабақтар"],
  ["/videos", "Бейнесабақтар"],
  ["/map", "Тарихи карта"],
  ["/games", "Ойындар"],
  ["/library", "Кітапхана"],
];
export function Mark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 70 58"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    >
      <g className="sun">
        <path d="M20 31a15 15 0 0 1 30 0M25 32a10 10 0 0 1 20 0" />
        <path fill="currentColor" d="M29 31a6 6 0 0 1 12 0l-6 3Z" />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + (i * 13 - 78) + " 35 31)"}
            d={i % 2 ? "M35 11V7" : "M35 11V3"}
          />
        ))}
      </g>
      <path
        d="M3 29Q22 29 35 40Q48 29 67 29M5 35Q22 35 35 46Q48 35 65 35M9 42Q23 42 35 53Q47 42 61 42"
        strokeWidth="3"
      />
    </svg>
  );
}
export function Logo() {
  return (
    <Link href="/" className="logo">
      <Mark />
      <span>
        DALA <small>ACADEMY</small>
      </span>
    </Link>
  );
}
export function Header() {
  const { u } = useDala(),
    path = usePathname(),
    [scroll, set] = useState(false),
    [open, toggle] = useState(false);
  useEffect(() => {
    function change() {
      set(scrollY > 32);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    change();
    addEventListener("scroll", change, { passive: true });
    addEventListener("keydown", key);
    return () => {
      removeEventListener("scroll", change);
      removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => toggle(false), [path]);
  return (
    <>
      <a href="#main" className="skip">
        Мазмұнға өту
      </a>
      <header className={path === "/" && !scroll && !open ? "top" : ""}>
        <div className="wrap head">
          <Logo />
          <nav className={open ? "open" : ""} onClick={() => toggle(false)}>
            {nav.map(([url, name], i) => (
              <Link
                key={url}
                style={{ animationDelay: i * 50 + "ms" }}
                href={url}
                aria-current={path === url ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
            <Link href="/dashboard" className="compact">
              Жеке кабинет
            </Link>
            <Link className="compact" href="/teacher">
              Мұғалім кабинеті
            </Link>
            {u.id === "guest" && (
              <Link className="compact" href="/login">
                Кіру
              </Link>
            )}
          </nav>
          <div className="actions">
            {u.id !== "guest" ? (
              <Link
                className="btn gold"
                href={u.role === "student" ? "/dashboard" : "/teacher"}
              >
                <UserRound size={18} />
                Кабинет
              </Link>
            ) : (
              <>
                <Link className="login" href="/login">
                  <UserRound size={18} />
                  Кіру
                </Link>
                <Link className="btn gold" href="/register">
                  Тіркелу
                </Link>
              </>
            )}
            <button
              className="compact"
              aria-label="Мәзір"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
export function Footer() {
  const p = usePathname();
  return p === "/" ? (
    <footer>
      <div className="wrap">
        <div className="between">
          <Logo />
          <div className="flow">
            {nav.slice(1).map(([u, t]) => (
              <Link key={u} href={u}>
                {t}
              </Link>
            ))}
          </div>
        </div>
        <div className="between">
          <p>5–11-сынып оқушыларына арналған Қазақстан тарихы платформасы.</p>
          <Link href="/teacher">
            Мұғалім кабинеті <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </footer>
  ) : null;
}
export const art = (id: number | string) => "/art/" + id + ".webp";
export function Cover({
  id,
  alt = "",
  eager = false,
}: {
  id: string | number;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <img
      className="cover"
      loading={eager ? "eager" : "lazy"}
      src={art(id)}
      alt={alt}
    />
  );
}
export function Go({
  href,
  children,
  gold = false,
}: {
  href: string;
  children: React.ReactNode;
  gold?: boolean;
}) {
  return (
    <Link href={href} className={"btn " + (gold ? "gold" : "")}>
      {children}
      <ArrowRight size={19} />
    </Link>
  );
}
export function Meter({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Ілгерілеу"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="meter"
    >
      <i style={{ width: Math.min(100, value) + "%" }} />
    </div>
  );
}
