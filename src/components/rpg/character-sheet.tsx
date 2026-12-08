import Image from "next/image";
import { character, site } from "@/content/site";
import portrait from "@/assets/portrait.png";
import { HERO_VIEWBOX, HeroSprite, PixelIcon, Win } from "./pixel";
import { SectionHead } from "./section-head";

export function CharacterSheet() {
  return (
    <section className="band wrap" id="character" data-ach="Met the hero">
      <SectionHead title="Character sheet" text="Every hero has an origin story. This is mine." />
      <div className="sheet">
        <Win title="Hero" className="portrait">
          <Image className="photo" src={portrait} alt={`Pixel-art portrait of ${site.name}`} placeholder="empty" />
          <svg className="px mini" viewBox={HERO_VIEWBOX} aria-hidden="true">
            <HeroSprite />
          </svg>
        </Win>

        <Win title="Stats">
          <dl className="stats">
            {character.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="abil">
            {character.abilities.map((a) => (
              <li key={a.title}>
                <PixelIcon kind={a.icon} color={a.color} shade={a.shade} />
                <div>
                  <b>{a.title}</b>
                  <span>{a.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </Win>

        <div className="bio-col">
          <Win className="parch bio">
            <p>
              <b>{character.lede}</b>
            </p>
            <p>{character.bio}</p>
          </Win>
          <Win title="Status effects" className="effects-win">
            <ul className="effects">
              {character.effects.map((e) => (
                <li key={e.label}>
                  <em>{e.label}</em>
                  {e.text}
                </li>
              ))}
            </ul>
          </Win>
        </div>
      </div>
    </section>
  );
}
