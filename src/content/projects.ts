/**
 * Projects, shown as quests in the quest log and at /projects/[slug].
 * Append an object to add a quest; its journal page, sitemap entry and
 * static params are generated from this list.
 */
export type QuestArt = "voice" | "web" | "graph";

export type Project = {
  slug: string;
  title: string;
  kind: "main" | "side";
  status: string;
  summary: string;
  objectives: string[];
  /** Tech stack, shown as loot. */
  stack: string[];
  art: QuestArt;
  /** Placeholder entry: replace with real work before launch. */
  sample?: boolean;
  links?: { label: string; href: string }[];
  /** Journal entries shown on the project's own page. */
  journal: { heading: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: "ai-voice-assistant",
    title: "AI Voice Assistant",
    kind: "main",
    status: "In progress",
    summary:
      "An intelligent voice application exploring speech recognition, transcription and natural voice interactions.",
    objectives: [
      "Recognise speech from the microphone",
      "Transcribe it with Whisper",
      "Hold a natural voice conversation",
    ],
    stack: ["Python", "Whisper", "AI"],
    art: "voice",
    journal: [
      { heading: "The idea", body: "A voice-first assistant that listens, transcribes what it hears and responds naturally." },
      { heading: "Approach", body: "Audio is captured and transcribed with Whisper; the transcript drives the assistant's responses." },
      { heading: "What's next", body: "Write about latency, accuracy and the trade-offs you meet as the project grows." },
    ],
  },
  {
    slug: "personal-portfolio",
    title: "Personal portfolio",
    kind: "side",
    status: "Live",
    summary: "This site: a typed, prerendered Next.js app, styled as a role-playing game.",
    objectives: ["Draw the title screen", "Fill the quest log", "Open the tavern"],
    stack: ["Next.js", "TypeScript", "CSS"],
    art: "web",
    sample: true,
    journal: [
      { heading: "Structure", body: "Content lives in src/content, the game UI in src/components, and every quest page is prerendered from this list." },
    ],
  },
  {
    slug: "notes-search-rag",
    title: "Notes search with RAG",
    kind: "side",
    status: "Prototype",
    summary: "Ask questions across a folder of notes and get answers that cite their sources.",
    objectives: ["Embed the notes", "Retrieve the best passages", "Answer with citations"],
    stack: ["Python", "Embeddings", "LLM"],
    art: "graph",
    sample: true,
    journal: [
      { heading: "Sample entry", body: "Replace this quest with your own work, or delete it from src/content/projects.ts." },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
