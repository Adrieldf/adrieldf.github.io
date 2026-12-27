import { caseStudies, practicalTool, type CaseStudy } from "@/content/site";
import { ClipPlayer } from "./ClipPlayer";
import { Drawing } from "./Drawings";
import { OutLink } from "./OutLink";
import { Reveal } from "./Reveal";

function CaseText({ study }: { study: CaseStudy }) {
  return (
    <div className="case-text">
      <div className="case-what">
        <h3>{study.title}</h3>
        <p className="lead">{study.summary}</p>
        <ul className="case-links">
          {study.links.map((link) => (
            <li key={link.href}>
              <OutLink link={link} context={link.label === "Source code" ? study.title : undefined} />
            </li>
          ))}
        </ul>
      </div>
      <div className="case-how">
        <Drawing id={study.drawing} />
        <h4>The hard part</h4>
        <p>{study.hardPart}</p>
        <p className="stack">{study.stack.join(", ")}</p>
      </div>
    </div>
  );
}

/** The first case has no clip of its own: the hero's camera lands on it, so the hero lays it out. */
export function Work() {
  const [first, ...rest] = caseStudies;
  return (
    <section className="work" aria-labelledby="work-title">
      <h2 id="work-title" className="visually-hidden">
        Selected work
      </h2>
      <article className="case case-first">
        <Reveal>
          <CaseText study={first} />
        </Reveal>
      </article>
      {rest.map((study) => (
        <article className="case" key={study.id}>
          <Reveal>
            <div className="case-media">
              <ClipPlayer clip={study.clip} title={study.title} />
            </div>
            <CaseText study={study} />
          </Reveal>
        </article>
      ))}
      <article className="tool">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={practicalTool.image} alt="The merger’s Minecraft-style form with a list of packs" loading="lazy" width={2382} height={1337} />
        <div>
          <h3>{practicalTool.title}</h3>
          <p>{practicalTool.summary}</p>
          <p className="stack">{practicalTool.stack.join(", ")}</p>
          <ul className="case-links">
            {practicalTool.links.map((link) => (
              <li key={link.href}>
                <OutLink link={link} context={link.label === "Source code" ? practicalTool.title : undefined} />
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
