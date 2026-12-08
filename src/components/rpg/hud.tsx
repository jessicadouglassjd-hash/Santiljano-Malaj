"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { observeAll, useGame } from "./game";
import { Heart } from "./pixel";

/** Sticky top bar: brand, section tabs, level + EXP (scroll progress), SFX toggle. */
export function Hud() {
  const { level, sfx, toggleSfx } = useGame();
  const [xp, setXp] = useState(0);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setXp(Math.min(100, (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -50% 0px" },
    );
    return observeAll("main section[id]", observer);
  }, []);

  return (
    <header className="hud">
      <div className="wrap">
        <Link className="brand" href="/">
          <Heart />
          <span>{site.name}</span>
        </Link>
        <nav className="tabs" aria-label="Main">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.href === `/#${active}` ? "tab on" : "tab"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="meter" title="Explore the page to level up">
          <span>LV {level}</span>
          <span className="bar" aria-hidden="true">
            <i style={{ width: `${xp}%` }} />
          </span>
        </div>
        <button className="sfx" type="button" aria-pressed={sfx} onClick={toggleSfx}>
          SFX {sfx ? "on" : "off"}
        </button>
      </div>
    </header>
  );
}
