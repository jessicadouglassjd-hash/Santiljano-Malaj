"use client";

import Link from "next/link";
import { useState } from "react";
import { projects } from "@/content/projects";
import { useGame } from "./game";
import { QuestArt } from "./quest-art";
import { SectionHead } from "./section-head";

export function QuestLog() {
  const { beep } = useGame();
  const [picked, setPicked] = useState(0);
  const q = projects[picked];
  const sampleCount = projects.filter((p) => p.sample).length;

  return (
    <section className="band quests" id="quests" data-ach="Read the quest log">
      <div className="wrap">
        <SectionHead
          title="Quest log"
          text="Projects I've been building. Main quests come first; side quests are smaller adventures."
        />
        <div className="log">
          <ul className="qlist">
            {projects.map((p, i) => (
              <li key={p.slug}>
                <button
                  type="button"
                  className={p.kind === "side" ? "qitem side" : "qitem"}
                  aria-pressed={i === picked}
                  onClick={() => {
                    setPicked(i);
                    beep(520, 0.07);
                  }}
                >
                  <span className="kind" aria-hidden="true">
                    {p.kind === "main" ? "!" : "?"}
                  </span>
                  <b>{p.title}</b>
                  <span>
                    {p.kind === "main" ? "Main" : "Side"} quest · {p.status}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <article className="win" aria-live="polite">
            <div className="qart">
              <QuestArt kind={q.art} />
            </div>
            <div className="qhead">
              <h3>{q.title}</h3>
              <span className="tag">{q.status}</span>
            </div>
            <p>{q.summary}</p>
            <ul className="obj">
              {q.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <div className="lbl">Loot</div>
            <div className="loot">
              {q.stack.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
            <Link className="pbtn" href={`/projects/${q.slug}`}>
              Read the journal ▶
            </Link>
          </article>
        </div>
        {sampleCount > 0 ? (
          <p className="note">
            {sampleCount} {sampleCount === 1 ? "quest is a sample" : "quests are samples"} to replace in
            src/content/projects.ts.
          </p>
        ) : null}
      </div>
    </section>
  );
}
