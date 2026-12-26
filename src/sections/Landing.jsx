import { useEffect, useRef, useState } from "react";
import { Icon, Socials } from "../components/Icons";
import "./landing.css";

const ottawa = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function GroundStation() {
  const [time, setTime] = useState(() => ottawa.format(Date.now()));
  useEffect(() => {
    const timer = setInterval(() => setTime(ottawa.format(Date.now())), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="station mono">
      <Icon name="pin" size={16} /> Ottawa, CA <span />
      <time>{time}</time>
    </div>
  );
}

function Spacecraft({ onClick }) {
  return (
    <div className="trajectory">
      <svg className="flight-line" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="track" x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="white" stopOpacity="0" offset=".18" />
            <stop stopColor="white" stopOpacity=".55" offset=".54" />
            <stop stopColor="white" stopOpacity=".28" offset="1" />
          </linearGradient>
        </defs>
        <path
          className="transmission"
          stroke="#ffbb90"
          strokeWidth="2.2"
          pathLength="1000"
          strokeLinecap="round"
          fill="none"
          d="M200 1200Q450 400 1120 110"
        />
        <path
          stroke="url(#track)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="3 6"
          fill="none"
          d="M200 1200Q450 400 1120 110"
        />
      </svg>
      <button
        className="spacecraft"
        onClick={onClick}
        title="Open the orbit simulator"
        aria-label="Open OA-01 orbit simulator"
      >
        <img src="/images/oa-01.webp" alt="" draggable="false" />
        <span className="locator">
          <span className="leader" />
          <span className="reticle">
            <Icon name="plus" size={16} />
          </span>
          <span className="craft-title mono">
            OA-01
            <span>
              Explore orbit <Icon name="external" size={12} />
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

export function Landing({ openOrbit, paused, setPaused }) {
  const root = useRef(null);
  function parallax(e) {
    if (paused || e.pointerType !== "mouse") return;
    root.current.style.setProperty("--dx", (e.clientX / window.innerWidth - 0.5) * 28 + "px");
    root.current.style.setProperty("--dy", (e.clientY / window.innerHeight - 0.5) * 24 + "px");
  }
  return (
    <section
      id="home"
      ref={root}
      className={"home" + (paused ? " paused" : "")}
      onPointerMove={parallax}
      aria-label="Introduction"
    >
      <div className="space">
        <div className="earth" />
        <Spacecraft onClick={openOrbit} />
      </div>
      <div className="frame intro">
        <div className="intro-copy">
          <div className="eyebrow mono">Software Developer</div>
          <h1>
            Omar
            <br />
            Abdelhadi<span>.</span>
          </h1>
          <p>
            I build full-stack applications and satellite data systems at the{" "}
            <strong>Canadian Space Division.</strong>
          </p>
          <div className="actions">
            <a className="button primary" href="#projects">
              View projects <Icon name="down" size={18} />
            </a>
            <a className="button secondary" href="#contact">
              Contact me <Icon name="mail" size={18} />
            </a>
          </div>
        </div>
      </div>
      <div className="frame hero-foot">
        <Socials />
        <a className="scroll-link mono" href="#about">
          <span />
          Scroll to explore
        </a>
        <div className="live">
          <GroundStation />
          <button
            className="pause"
            aria-label={paused ? "Play animation" : "Pause animation"}
            title={paused ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
