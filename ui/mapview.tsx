"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useRef } from "react";
const Atlas = dynamic(() => import("./atlas"), {
  ssr: false,
  loading: () => <p>Карта жүктелуде…</p>,
});
export function MapView() {
  const ref = useRef<HTMLDivElement>(null),
    [initial, set] = useState(-1);
  useEffect(() => {
    const el = ref.current!,
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            const q = new URLSearchParams(location.search).get("place");
            set(q && /^[0-8]$/.test(q) ? +q : 3);
            observer.disconnect();
          }
        },
        { rootMargin: "400px" },
      );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ minHeight: 380 }}>
      {initial >= 0 && <Atlas initial={initial} />}
    </div>
  );
}
