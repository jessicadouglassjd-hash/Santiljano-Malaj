import Link from "next/link";
import { HERO_VIEWBOX, HeroSprite } from "@/components/rpg/pixel";

export default function NotFound() {
  return (
    <section className="wrap gameover">
      <svg className="px" viewBox={HERO_VIEWBOX} aria-hidden="true">
        <HeroSprite />
      </svg>
      <h1>Game over</h1>
      <p>This path leads nowhere. The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link className="pbtn" href="/">
        Continue? ▶
      </Link>
    </section>
  );
}
