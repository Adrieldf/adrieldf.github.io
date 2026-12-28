import { caseStudies, profile, seo } from "@/content/site";
import { Contact, SiteFooter } from "@/components/site/Contact";
import { Experience } from "@/components/site/Experience";
import { Games } from "@/components/site/Games";
import { Hero } from "@/components/site/Hero";
import { Process } from "@/components/site/Process";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Work } from "@/components/site/Work";
import { FloorPlan } from "@/components/site/room/FloorPlan";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: profile.url,
  jobTitle: "Senior Web Engineer",
  description: seo.description,
  address: { "@type": "PostalAddress", addressLocality: "Oshawa", addressRegion: "ON", addressCountry: "CA" },
  sameAs: [profile.linkedin, profile.github, profile.itch],
  knowsAbout: ["Three.js", "React", "TypeScript", "WebGL", "Interactive 3D", "Game development"],
};

const [first] = caseStudies;

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero
          plan={<FloorPlan />}
          clip={first.clip}
          clipTitle={first.title}
          copy={
            <>
              <h1>{profile.headline}</h1>
              <p className="lead">
                {profile.intro.before}
                <a href={profile.intro.link.href}>{profile.intro.link.label}</a>
                {profile.intro.after}
              </p>
              <p className="hero-actions">
                <a className="button" href="#work">
                  See my work
                </a>
                <a className="button button-quiet" href="#contact">
                  Get in touch
                </a>
              </p>
            </>
          }
        />
        <Work />
        <Experience />
        <Process />
        <Games />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
