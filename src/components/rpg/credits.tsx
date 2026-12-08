import Link from "next/link";
import { site } from "@/content/site";

export function Credits() {
  return (
    <footer className="credits">
      <div className="wrap">
        <h2>Thanks for playing</h2>
        <p>
          Designed and built by {site.name} · © {site.year}
        </p>
        <nav aria-label="Social">
          {site.social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </nav>
        <Link className="pbtn" href="/#start">
          Continue? ▲
        </Link>
      </div>
    </footer>
  );
}
