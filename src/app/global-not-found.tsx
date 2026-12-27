import type { Metadata } from "next";
import { bootScript } from "./(site)/bootScript";
import { archivo } from "./(site)/fonts";
import "./(site)/site.css";

export const metadata: Metadata = {
  title: "Page not found, Adriel Izoton de Faci",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={archivo.variable} data-theme="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <main className="not-found">
          <svg viewBox="0 0 320 220" aria-hidden="true">
            <path pathLength={1} d="M20 20H300V200H190M150 200H20V20" />
            <path pathLength={1} d="M150 200V160A40 40 0 0 1 190 200" />
            <path pathLength={1} d="M190 20V90M190 130V140H300" />
          </svg>
          <h1>This room isn’t on the plan.</h1>
          <p className="lead">The page you’re after has moved or never existed.</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- this page renders outside the app router */}
          <a className="button" href="/">
            Back to the front door
          </a>
        </main>
      </body>
    </html>
  );
}
