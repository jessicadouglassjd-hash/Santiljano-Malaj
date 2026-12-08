"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { site } from "@/content/site";
import { useGame } from "./game";
import portrait from "@/assets/portrait.png";

/**
 * The title-screen dialog box: typewriter greeting (click to skip) and a
 * start menu you can drive with the arrow keys. The full text is in the
 * server HTML, so it reads fine before JavaScript loads.
 */
export function Dialog() {
  const { beep } = useGame();
  const full = site.greeting;
  const [shown, setShown] = useState(full.length);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const tick = () => {
      n++;
      setShown(n);
      if (n % 3 === 0) beep(880, 0.015, 0.02);
      if (n < full.length) timer.current = setTimeout(tick, full[n - 1] === "." ? 260 : 32);
    };
    timer.current = setTimeout(() => {
      setShown(0);
      tick();
    }, 500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [full, beep]);

  const skip = () => {
    if (timer.current) clearTimeout(timer.current);
    setShown(full.length);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll<HTMLAnchorElement>(".choice") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLAnchorElement);
    const next = (i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
    items[next < 0 ? 0 : next]?.focus();
    beep(440, 0.04);
  };

  const typing = shown < full.length;

  return (
    <div className="dialog-wrap">
      <div className="wrap">
        <div className="win dialog" onClick={skip}>
          <div className="talk">
            <Image className="face" src={portrait} alt="" width={96} height={96} placeholder="empty" preload />
            <div>
              <div className="speaker">{site.name}</div>
              <p className={typing ? "say typing" : "say"}>
                <span className="sr-only">{full}</span>
                <span aria-hidden="true">{full.slice(0, shown)}</span>
              </p>
            </div>
          </div>
          <div className="menu" role="menu" aria-label="Start menu" ref={menu} onKeyDown={onKey}>
            {site.startMenu.map((item) => (
              <Link
                key={item.href}
                className="choice"
                role="menuitem"
                href={item.href}
                onMouseEnter={() => beep(440, 0.03)}
              >
                {item.label} <small>{item.hint}</small>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
