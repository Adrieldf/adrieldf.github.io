import { experience } from "@/content/site";
import { Reveal } from "./Reveal";

export function Experience() {
  const { start, end, education, body } = experience;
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
          <p>
            {body.before}
            <a href={body.link.href}>{body.link.label}</a>
            {body.after}
          </p>
          <p id="highlights">{experience.highlightsTitle}</p>
          <ul className="highlights" aria-labelledby="highlights">
            {experience.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{experience.mentoring}</p>
        </Reveal>
        <h3 className="earlier-title">Earlier roles</h3>
        <ul className="earlier">
          {experience.earlier.map((role) => (
            <li key={role.dates}>
              <p>
                <strong>{role.title}</strong>, {role.company}
              </p>
              <p className="stack">{role.dates}</p>
              <p className="earlier-what">{role.what}</p>
            </li>
          ))}
        </ul>
        <h3 className="earlier-title">Education</h3>
        <ul className="earlier">
          {education.map((item) => (
            <li key={item.title}>
              <p>
                <strong>{item.title}</strong>, {item.school}
              </p>
              <p className="stack">{item.dates}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
