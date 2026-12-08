"use client";

import { useState } from "react";
import { inventory } from "@/content/skills";
import { useGame } from "./game";
import { PixelIcon, Win } from "./pixel";
import { SectionHead } from "./section-head";

export function Inventory() {
  const { beep } = useGame();
  const [bagIndex, setBagIndex] = useState(0);
  const [picked, setPicked] = useState(inventory[0].sections[0].items[0].name);
  const bag = inventory[bagIndex];
  const section = bag.sections.find((s) => s.items.some((i) => i.name === picked)) ?? bag.sections[0];
  const it = section.items.find((i) => i.name === picked) ?? section.items[0];

  const openBag = (i: number) => {
    setBagIndex(i);
    setPicked(inventory[i].sections[0].items[0].name);
    beep(520, 0.05);
  };

  return (
    <section className="band wrap band-flush-top" id="inventory" data-ach="Opened the inventory">
      <SectionHead title="Inventory" text="The tools I carry into every quest. Open a bag, then pick an item to inspect it." />
      <div className="bags" role="tablist" aria-label="Item bags">
        {inventory.map((b, i) => (
          <button
            key={b.title}
            type="button"
            role="tab"
            id={`bag-${i}`}
            aria-selected={i === bagIndex}
            aria-controls="bag-panel"
            className="bag"
            onClick={() => openBag(i)}
          >
            <PixelIcon kind={b.icon} color={b.badge} shade="#1a1020" />
            {b.title}
            <small>{b.sections.reduce((n, s) => n + s.items.length, 0)}</small>
          </button>
        ))}
      </div>
      <div className="inv">
        <div className="grid" role="tabpanel" id="bag-panel" aria-labelledby={`bag-${bagIndex}`}>
          {bag.sections.map((s) => (
            <div key={s.title} className="pouch">
              {bag.sections.length > 1 && <div className="cat">{s.title}</div>}
              {s.items.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="slot"
                  aria-pressed={item.name === it.name}
                  onClick={() => {
                    setPicked(item.name);
                    beep(660, 0.06);
                  }}
                >
                  <PixelIcon kind={bag.icon} color={item.color} shade={item.shade} />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <Win title="Inspect" className="detail" aria-live="polite">
          <div className="big">
            <PixelIcon kind={bag.icon} color={it.color} shade={it.shade} />
          </div>
          <h3>{it.name}</h3>
          <span className="rar" style={{ background: bag.badge }}>
            {bag.type}
          </span>
          {bag.sections.length > 1 && <span className="sub">{section.title}</span>}
          <p>{it.text}</p>
        </Win>
      </div>
    </section>
  );
}
