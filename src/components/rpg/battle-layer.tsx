"use client";

import { useEffect, useRef } from "react";
import sprites from "./sprites.json";
import { startBattle } from "./battle-engine";

/**
 * Overlay on the title scene where the hero fights an endless stream of bugs.
 * Same viewBox and crop as the scene, so both layers line up at every width.
 * The engine drives the DOM directly; React only mounts it.
 */
export function BattleLayer() {
  const svg = useRef<SVGSVGElement>(null);
  const squashed = useRef<HTMLElement>(null);
  const issue = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!svg.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return startBattle(svg.current, sprites, {
      squashed: squashed.current,
      issue: issue.current,
      still,
    });
  }, []);

  return (
    <>
      <svg
        ref={svg}
        className="px battle"
        viewBox="0 0 480 160"
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label="The hero fights an endless swarm of software bugs, fixing issues one after another"
      />
      <p className="tally">
        <span>
          Bugs squashed <b ref={squashed}>0000</b>
        </span>
        <span>
          Last fix <b ref={issue}>none yet</b>
        </span>
      </p>
    </>
  );
}
