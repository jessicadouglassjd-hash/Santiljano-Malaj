import { site } from "@/content/site";
import { Raven, Win } from "./pixel";
import { CopyButton } from "./copy-button";

export function Tavern() {
  return (
    <section className="band tavern" id="tavern" data-ach="Found the tavern">
      <div className="wrap inn">
        <div>
          <h2>Have an interesting project in mind?</h2>
          <p>Let&apos;s connect and explore ideas, technology and opportunities to build something meaningful.</p>
        </div>
        <Win title="Tavern">
          <div className="raven">
            <Raven />
            <p>A raven waits on the windowsill, ready to carry your message to:</p>
          </div>
          <p className="addr">{site.email}</p>
          <div className="btns">
            <a className="pbtn" href={`mailto:${site.email}`}>
              Send email ▶
            </a>
            <CopyButton value={site.email} />
          </div>
        </Win>
      </div>
    </section>
  );
}
