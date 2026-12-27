import { aiWorkflow, measurements, profile } from "@/content/site";
import { OutLink } from "./OutLink";
import { Todos } from "./Todos";

export function Process() {
  const { made } = aiWorkflow;
  return (
    <section id="process" className="band" aria-labelledby="process-title">
      <h2 id="process-title">How I build with AI</h2>
      <div>
        {aiWorkflow.body.map((paragraph, index) => (
          <p key={paragraph} className={index === 0 ? "lead" : undefined}>
            {paragraph}
          </p>
        ))}
        <Todos items={aiWorkflow.todos} />
        <details className="made">
          <summary>{made.summary}</summary>
          <p>{made.intro}</p>
          <dl className="made-stack">
            {made.stack.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.use}</dd>
              </div>
            ))}
          </dl>
          {measurements.items.length > 0 && (
            <>
              <dl className="made-numbers">
                {measurements.items.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="stack">{measurements.note}</p>
            </>
          )}
          <OutLink link={{ label: "Read the source", href: profile.repo }} />
        </details>
      </div>
    </section>
  );
}
