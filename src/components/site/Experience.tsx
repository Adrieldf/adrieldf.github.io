import { experience } from "@/content/site";
import { Reveal } from "./Reveal";
import { Todos } from "./Todos";

export function Experience() {
  const { start, end } = experience;
  return (
    <section id="experience" className="band experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <div>
        <p className="lead">{experience.lead}</p>
        <Reveal className="job">
          {/* A dimension line, like the ones on a floor plan: the length is the time. */}
          <p className="job-dates">
            <time dateTime={start.iso}>{start.label}</time>
            <span className="job-line" aria-hidden="true" />
            <span className="visually-hidden"> to </span>
            <time dateTime={end.iso}>{end.label}</time>
          </p>
          <h3>
            {experience.company}, {experience.role}
          </h3>
          <p className="stack">
            {experience.products.join(" and ")} ({experience.roleNote})
          </p>
          <p>{experience.body}</p>
          <p id="highlights">{experience.highlightsTitle}</p>
          <ul className="highlights" aria-labelledby="highlights">
            {experience.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
        {experience.earlier.length > 0 && (
          <>
            <h3 className="earlier-title">Earlier roles</h3>
            <ul className="earlier">
              {experience.earlier.map((role) => (
                <li key={`${role.company} ${role.title}`}>
                  <span>
                    <strong>{role.title}</strong>, {role.company}
                  </span>
                  <span className="stack">{role.dates}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <Todos items={experience.todos} />
      </div>
    </section>
  );
}
