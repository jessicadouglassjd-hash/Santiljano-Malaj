import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { QuestArt } from "@/components/rpg/quest-art";

// Every quest is prerendered at build time. With cacheComponents enabled
// this must return at least one entry, so keep one project in the list.
export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

export default async function QuestJournal({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const q = getProject(slug);
  if (!q) notFound();

  return (
    <article className="journal wrap">
      <header className="journal-head">
        <Link href="/#quests" className="back">
          ◀ Quest log
        </Link>
        <div className="qhead">
          <span className="tag">
            {q.kind === "main" ? "Main" : "Side"} quest · {q.status}
          </span>
        </div>
        <h1>{q.title}</h1>
        <p>{q.summary}</p>
        <div className="loot">
          {q.stack.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      </header>

      <div className="win journal-art">
        <QuestArt kind={q.art} />
      </div>

      <div className="entries">
        <section>
          <h2>Objectives</h2>
          <ul className="obj">
            {q.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
        {q.journal.map((entry) => (
          <section key={entry.heading}>
            <h2>{entry.heading}</h2>
            <p>{entry.body}</p>
          </section>
        ))}
        {q.links?.length ? (
          <div className="btns">
            {q.links.map((l) => (
              <a key={l.href} className="pbtn" href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label} ▶
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
