import type { Link } from "@/content/site";

/** External link with the arrow that marks it as leaving the site. */
export function OutLink({ link, context }: { link: Link; context?: string }) {
  return (
    <a className="out-link" href={link.href}>
      {link.label}
      {context && <span className="visually-hidden"> ({context})</span>}
      <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
        <path d="M2.5 9.5l7-7M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </a>
  );
}
