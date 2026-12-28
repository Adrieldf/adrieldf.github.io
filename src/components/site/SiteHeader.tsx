import { profile } from "@/content/site";
import { ThemeToggle } from "./ThemeToggle";

const sections = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#games", label: "Games" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header id="top" className="site-header">
      <a className="site-name" href="#main">
        {profile.name}
      </a>
      <nav aria-label="Sections">
        <ul>
          {sections.map((section) => (
            <li key={section.href}>
              <a href={section.href}>{section.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
    </header>
  );
}
