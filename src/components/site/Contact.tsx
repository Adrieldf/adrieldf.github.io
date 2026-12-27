import { contact, profile } from "@/content/site";
import { OutLink } from "./OutLink";
import { Todos } from "./Todos";

export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{contact.heading}</h2>
      <p className="lead">{contact.body}</p>
      <a className="contact-email" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <ul className="case-links">
        {contact.links.map((link) => (
          <li key={link.href}>
            <OutLink link={link} />
          </li>
        ))}
      </ul>
      <Todos items={contact.todos} />
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        {profile.name}, {profile.location}
      </p>
      {/* A plain link: /old has its own root layout, so it is always a full page load. */}
      <a href="/old/">See the previous version</a>
    </footer>
  );
}
