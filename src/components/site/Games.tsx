import { games, gamesIntro } from "@/content/site";
import { OutLink } from "./OutLink";

export function Games() {
  return (
    <section id="games" className="games" aria-labelledby="games-title">
      <div className="band">
        <h2 id="games-title">Games</h2>
        <p className="lead">{gamesIntro}</p>
      </div>
      <ul className="games-list">
        {games.map((game) => (
          <li key={game.title}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.image} alt="" loading="lazy" width={320} height={240} />
            <h3>{game.title}</h3>
            <p>{game.line}</p>
            <p className="stack">{game.context}</p>
            <p className="game-links">
              {game.links.map((link) => (
                <OutLink key={link.href} link={link} context={game.title} />
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
