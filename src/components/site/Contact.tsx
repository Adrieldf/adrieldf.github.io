import { contact, profile } from "@/content/site";
import { OutLink } from "./OutLink";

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
      {/* A link to the header, so keyboard focus moves up with the page. */}
      <a className="button button-quiet to-top" href="#top">
        Back to top
        <svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true">
          <path d="M6 10.5v-9M2 5.5l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </a>
    </footer>
  );
}
