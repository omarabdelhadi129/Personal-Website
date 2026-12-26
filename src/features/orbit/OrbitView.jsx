import { useEffect, useId, useState } from "react";
import { Icon } from "../../components/Icons";
import { OTTAWA_LATITUDE, orbitAt } from "./orbit";
import { OrbitalMap } from "./OrbitalMap";
import "./orbit.css";

const initial = { inclination: 30, altitude: 1400, speed: 120 };

function OrbitExperiment({
  label,
  hint,
  value,
  unit,
  min,
  max,
  step,
  example,
  onChange,
  question,
  children,
}) {
  const prompt = useId();
  return (
    <div className="orb-experiment">
      <details className="orb-concept" name="orbit-help">
        <summary>
          {label} <Icon name="info" size={15} />
          <span aria-hidden="true">
            {value}
            {unit}
          </span>
        </summary>
        <p>{hint}</p>
      </details>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={value + (unit === "°" ? " degrees" : " kilometres")}
        aria-describedby={prompt}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <div className="orb-question">
        <strong id={prompt}>{question}</strong>
        <button onClick={() => onChange(example)}>
          Try {example}
          {unit}
        </button>
      </div>
      <p role="status" aria-atomic="true">
        {children}
      </p>
    </div>
  );
}

export default function OrbitView() {
  const [settings, setSettings] = useState(initial);
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [reset, setReset] = useState(0);
  const { altitude, inclination, speed } = settings;
  const { velocity, period, orbitsPerDay } = orbitAt(altitude);
  const reachesOttawaLatitude = inclination >= OTTAWA_LATITUDE;
  const update = (name, value) => setSettings((current) => ({ ...current, [name]: value }));

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (motion.matches) setPaused(true);
    };
    motion.addEventListener("change", stop);
    return () => motion.removeEventListener("change", stop);
  }, []);

  return (
    <div className="orbit-view">
      <div className="orb-layout">
        <OrbitalMap
          settings={settings}
          paused={paused}
          reset={reset}
          solved={orbitsPerDay >= 15 && reachesOttawaLatitude}
        />
        <div className="orb-readout">
          <div>
            Orbital speed<strong>{velocity.toFixed(2)} km/s</strong>
          </div>
          <div>
            One orbit<strong>{(period / 60).toFixed(1)} min</strong>
          </div>
        </div>
        <div className="orb-controls">
          <OrbitExperiment
            label="Altitude"
            hint="Altitude is the height above Earth’s surface. Closer to Earth, gravity pulls harder, so OA-01 has to move faster to stay in a circular orbit."
            value={altitude}
            unit=" km"
            min={300}
            max={2000}
            step={50}
            example={orbitsPerDay >= 15 ? initial.altitude : 500}
            onChange={(km) => update("altitude", km)}
            question="Can it make 15 orbits a day?"
          >
            {orbitsPerDay >= 15 ? "Yes, " : "Only "}
            {orbitsPerDay.toFixed(1)} at this height. Lower orbits are shorter and faster.
          </OrbitExperiment>
          <OrbitExperiment
            label="Inclination"
            hint="Inclination is the tilt of the orbit relative to the equator. Keep the altitude fixed and change the tilt. Notice how far north OA-01 travels while the time for one orbit stays the same."
            value={inclination}
            unit="°"
            min={0}
            max={90}
            step={1}
            example={reachesOttawaLatitude ? initial.inclination : 62}
            onChange={(degrees) => update("inclination", degrees)}
            question="Can it reach Ottawa’s latitude?"
          >
            {reachesOttawaLatitude ? "Yes." : "No."} Ottawa sits at {OTTAWA_LATITUDE}° N.{" "}
            {inclination === 0
              ? "With no tilt, OA-01 stays over the equator."
              : inclination === 90
                ? "At this tilt, OA-01 crosses both poles."
                : `This tilt takes OA-01 up to ${inclination}° north and south.`}
          </OrbitExperiment>
          <div className="orb-rates" role="group" aria-label="Simulation speed">
            {[1, 30, 120, 480].map((rate) => (
              <button key={rate} aria-pressed={rate === speed} onClick={() => update("speed", rate)}>
                {rate}×
              </button>
            ))}
          </div>
          <div className="orb-actions">
            <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
            <button
              onClick={() => {
                setSettings(initial);
                setReset((n) => n + 1);
              }}
            >
              Reset
            </button>
          </div>
          <details
            className="orb-notes"
            onToggle={({ currentTarget }) => {
              if (currentTarget.open) currentTarget.scrollIntoView({ block: "nearest" });
            }}
          >
            <summary>
              How I built this <Icon name="plus" size={18} />
            </summary>
            <p>
              I modelled a circular orbit around a spherical Earth. OA-01’s angle above or below the
              equator gives its latitude. For longitude, I subtract Earth’s rotation from its angle
              around the polar axis. A pass directly over Ottawa would need both coordinates to line up.
            </p>
            <p>
              In Three.js, I use a depth test to draw dashes where Earth hides the orbit. Without WebGL
              2, I sample the next orbit one degree at a time and plot its ground track in SVG.
            </p>
          </details>
        </div>
        <p className="orb-credit">
          Planet textures by{" "}
          <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">
            Solar System Scope
          </a>
          {" · "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
        </p>
      </div>
    </div>
  );
}
