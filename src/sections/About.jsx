import { Icon } from "../components/Icons";

export function About({ openOrbit }) {
  return (
    <section className="frame block about" id="about" data-world="moon">
      <div className="planet-point" aria-hidden="true" />
      <div className="arrival profile">
        <div className="eyebrow mono">About me</div>
        <h2>
          Hi, I’m Omar<span>.</span>
        </h2>
        <p>
          I’m a software developer based in Ottawa. I love building things people enjoy using, and I’m
          just as interested in the backend that keeps them fast and reliable.
        </p>
        <p>
          At the Canadian Space Division, I work on space domain awareness. I build Java services that
          process satellite data and interactive maps that help teams make sense of it.
        </p>
        <div className="demo-invite">
          <h3>Curious what that looks like?</h3>
          <p>
            I built a small simulator with a fictional satellite, OA-01. Can you get it to circle Earth
            at least 15 times a day and reach Ottawa’s latitude?
          </p>
          <button className="demo-link" onClick={openOrbit}>
            Try the orbit simulator <Icon name="external" size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
