"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Trophy } from "./pixel";

/**
 * Game layer for the whole site: chiptune SFX (off by default), achievements
 * with a toast queue, a level that rises as sections are discovered, and
 * pixel sparks on button clicks. Sections opt in with data-ach="Achievement".
 */
type Game = {
  sfx: boolean;
  toggleSfx: () => void;
  beep: (freq: number, dur?: number, vol?: number) => void;
  unlock: (text: string) => void;
  level: number;
};

const GameContext = createContext<Game | null>(null);

export function useGame() {
  const game = useContext(GameContext);
  if (!game) throw new Error("useGame must be used inside <GameProvider>");
  return game;
}

/**
 * Observe every element matching `selector`, including ones that mount later
 * (the provider lives in the root layout and outlives page navigations).
 * Returns a cleanup function.
 */
export function observeAll(selector: string, observer: IntersectionObserver) {
  const scan = () => document.querySelectorAll(selector).forEach((el) => observer.observe(el));
  scan();
  const mutations = new MutationObserver(scan);
  mutations.observe(document.body, { childList: true, subtree: true });
  return () => {
    mutations.disconnect();
    observer.disconnect();
  };
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function GameProvider({ children }: { children: ReactNode }) {
  const [sfx, setSfx] = useState(false);
  const [found, setFound] = useState(0);
  const [toast, setToast] = useState("");
  const [visible, setVisible] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const sfxRef = useRef(false);
  const queue = useRef<string[]>([]);
  const showing = useRef(false);

  const beep = useCallback((freq: number, dur = 0.05, vol = 0.04) => {
    const ac = audio.current;
    if (!sfxRef.current || !ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain).connect(ac.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.stop(ac.currentTime + dur);
  }, []);

  const toggleSfx = useCallback(() => {
    const next = !sfxRef.current;
    if (next && !audio.current) {
      try {
        audio.current = new AudioContext(); // must be created inside a click
      } catch {
        return;
      }
    }
    sfxRef.current = next;
    setSfx(next);
    beep(660, 0.08);
    setTimeout(() => beep(990, 0.1), 90);
  }, [beep]);

  // Show queued achievements one at a time; text stays while the toast slides out.
  const unlock = useCallback(
    (text: string) => {
      const play = () => {
        const item = queue.current.shift();
        if (!item) {
          showing.current = false;
          return;
        }
        showing.current = true;
        setToast(item);
        setVisible(true);
        beep(784, 0.08);
        setTimeout(() => beep(1046, 0.12), 100);
        setTimeout(() => {
          setVisible(false);
          setTimeout(play, 300);
        }, 2200);
      };
      queue.current.push(text);
      if (!showing.current) play();
    },
    [beep],
  );

  // Discover sections: level up once per section with data-ach.
  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name = (entry.target as HTMLElement).dataset.ach ?? "";
          if (!entry.isIntersecting || seen.has(name)) continue;
          seen.add(name);
          setFound((n) => n + 1);
          unlock(name);
        }
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    return observeAll("[data-ach]", observer);
  }, [unlock]);

  // Pixel sparks and a click blip on every game button.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element).closest(".pbtn, .choice");
      if (!target) return;
      beep(330, 0.05);
      setTimeout(() => beep(660, 0.06), 50);
      if (reducedMotion() || e.detail === 0) return; // skip for keyboard clicks
      const colors = ["#ffd166", "#ff6b4a", "#5be3b0"];
      for (let i = 0; i < 10; i++) {
        const p = document.createElement("i");
        const a = (i / 10) * Math.PI * 2;
        p.className = "spark";
        p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${colors[i % 3]};--dx:${Math.round(Math.cos(a) * 40)}px;--dy:${Math.round(Math.sin(a) * 40)}px`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 650);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [beep]);

  return (
    <GameContext.Provider value={{ sfx, toggleSfx, beep, unlock, level: 1 + found }}>
      {children}
      <div className={`win toast${visible ? " show" : ""}`} role="status">
        <Trophy />
        <div>
          <b>Achievement unlocked</b>
          <span>{toast}</span>
        </div>
      </div>
    </GameContext.Provider>
  );
}
