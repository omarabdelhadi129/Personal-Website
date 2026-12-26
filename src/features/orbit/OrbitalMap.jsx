import { useEffect, useRef, useState } from "react";
import day from "../../assets/orbit/daymap.jpg";
import { buildGlobe } from "./globe";
import {
  RADIUS,
  ROTATION,
  TURN,
  coordinates,
  groundTrack,
  orbitAt,
  orbitalPlane,
  satellite,
} from "./orbit";

const epoch = { phase: -1.05, spin: -0.16 };
const coordinate = (degrees, poles) => Math.abs(degrees).toFixed(2) + "° " + poles[degrees < 0 ? 1 : 0];

export function OrbitalMap({ settings, paused, reset, solved }) {
  const canvas = useRef(null);
  const marker = useRef(null);
  const track = useRef(null);
  const globe = useRef(null);
  const clock = useRef({ ...epoch });
  const lat = useRef(null);
  const lon = useRef(null);
  const [flat, setFlat] = useState(false);
  const refresh = useRef(null);

  useEffect(() => {
    globe.current = buildGlobe(canvas.current, () => refresh.current?.());
    setFlat(!globe.current);
    return () => {
      globe.current?.dispose();
    };
  }, []);

  useEffect(() => {
    clock.current = { ...epoch };
    globe.current?.reset();
  }, [reset]);

  useEffect(() => {
    const { altitude, inclination, speed } = settings;
    const { radius, motion } = orbitAt(altitude);
    const plane = orbitalPlane(inclination);
    const time = clock.current;
    let last = performance.now();
    let lastReadout = -Infinity;
    let frame;
    function render(now) {
      const seconds = paused ? 0 : Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      time.phase = (time.phase + seconds * motion) % TURN;
      time.spin = (time.spin + seconds * ROTATION) % TURN;
      const position = satellite(time.phase, plane);
      const { latitude, longitude } = coordinates(position, time.spin);
      if (now - lastReadout >= 100) {
        lat.current.textContent = coordinate(latitude, "NS");
        lon.current.textContent = coordinate(longitude, "EW");
        if (track.current) track.current.setAttribute("d", groundTrack(time, plane, motion));
        lastReadout = now;
      }
      const point = globe.current?.draw(plane, radius / RADIUS, time.spin, position) ?? {
        x: longitude / 360 + 0.5,
        y: 0.5 - latitude / 180,
      };
      marker.current.style.left = point.x * 100 + "%";
      marker.current.style.top = point.y * 100 + "%";
      marker.current.classList.toggle("is-behind", !!point.behind);
      marker.current.classList.toggle("is-right", point.x > 0.74);
      if (!paused) frame = requestAnimationFrame(render);
    }
    // While paused, camera, size and texture changes can still invalidate the frame.
    if (paused) refresh.current = () => render(performance.now());
    render(last);
    return () => {
      refresh.current = null;
      cancelAnimationFrame(frame);
    };
  }, [settings, paused, reset, flat]);

  return (
    <>
      <div className="orb-stage">
        <header className="orb-heading">
          <h2>
            <span>OA-01</span> Orbit simulator
          </h2>
          <p role="status">
            {solved
              ? "You got both! OA-01 circles Earth at least 15 times a day and reaches Ottawa’s latitude. Passing over the city also depends on longitude."
              : "OA-01 is a fictional satellite. Change the height and tilt of its orbit to see if it can circle Earth 15 times a day and reach Ottawa’s latitude."}
          </p>
        </header>
        <div className={flat ? "orb-scene is-flat" : "orb-scene"}>
          {flat && (
            <>
              <img src={day} alt="World map with projected ground track" />
              <svg viewBox="0 0 360 180" aria-hidden="true">
                <path
                  ref={track}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </>
          )}
          <canvas
            ref={canvas}
            tabIndex={flat ? -1 : 0}
            role="img"
            aria-label="Earth with simulated satellite orbit. Drag or use the arrow keys to rotate. Use plus and minus to zoom."
          />
          <span ref={marker} className="orb-marker" aria-hidden="true">
            <span>OA-01</span>
          </span>
        </div>
        <p className="orb-hint">
          {flat ? "Ground track · Next orbit" : "Drag to rotate  ·  Scroll or pinch to zoom"}
        </p>
      </div>
      <div className="orb-coords">
        <div>
          Latitude
          <strong ref={lat} />
        </div>
        <div>
          Longitude
          <strong ref={lon} />
        </div>
      </div>
    </>
  );
}
