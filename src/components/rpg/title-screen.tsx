import { site } from "@/content/site";
import { Scene } from "./scene";
import { Dialog } from "./dialog";

export function TitleScreen() {
  return (
    <section className="title" id="start" aria-label="Title screen">
      <div className="wrap logo">
        <div>
          <h1>{site.name}</h1>
          <p>{site.role}</p>
        </div>
        <span className="press" aria-hidden="true">
          Press start ▼
        </span>
      </div>
      <Scene />
      <Dialog />
    </section>
  );
}
