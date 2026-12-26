import { useEffect, useRef } from "react";
import "./journey.css";

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));

// A repeatable point cloud. Reversing the scroll retraces the same flight.
function starField() {
  let seed = 341;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 7200 }, () => ({
    x: random() - 0.5,
    y: random() - 0.5,
    z: random(),
    brightness: 0.16 + random() * 0.76,
    size: 0.23 + 0.62 * random() ** 4,
  }));
}

function drawStars(ctx, stars, width, height, distance, speed) {
  const cx = width * (0.5 + 0.065 * Math.sin(distance * 1.25));
  const cy = height * 0.49;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = ctx.strokeStyle = "#dce9ff";
  ctx.lineCap = "round";
  const count = Math.min(stars.length, 800 + (width * height) / 385);
  for (let i = 0; i < count; i++) {
    const star = stars[i];
    const z = 1 - ((star.z + distance) % 1);
    const dx = (star.x * width) / z,
      dy = (star.y * height) / z;
    const x = cx + dx,
      y = cy + dy;
    if (x < 0 || x >= width || y < 0 || y >= height) continue;
    const r = star.size * Math.min(2.6, 0.72 / z);
    ctx.globalAlpha = star.brightness * clamp((1 - z) * 8);
    if (speed > 0.001) {
      const tail = Math.min(0.16, speed / z);
      ctx.lineWidth = r * 1.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - tail * dx, y - tail * dy);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (i % 79 === 0 && r > 0.7) {
      ctx.fillRect(x - 3 * r, y - 0.3, 6 * r, 0.6);
      ctx.fillRect(x - 0.3, y - 3 * r, 0.6, 6 * r);
    }
  }
}

export default function Journey({ paused }) {
  const stage = useRef(null);
  const still = useRef(paused);
  const update = useRef(null);
  useEffect(() => {
    still.current = paused;
    update.current?.();
  }, [paused]);

  useEffect(() => {
    const sky = stage.current;
    const [field, space] = sky.querySelectorAll("canvas");
    const ctx = field.getContext("2d");
    const stars = starField();
    const stops = Array.from(document.querySelectorAll("[data-world]"), (section) => ({
      section,
      marker: section.querySelector(".planet-point"),
      content: section.querySelector(".arrival"),
    }));
    const home = document.getElementById("home");
    const contact = document.getElementById("contact");
    let scene,
      frame,
      disposed = false,
      visible = false,
      speed = 0;
    let width,
      height,
      ratio,
      last = window.scrollY,
      then = performance.now();
    function request() {
      if (!frame && !disposed) frame = requestAnimationFrame(render);
    }
    function resize() {
      width = sky.clientWidth;
      height = sky.clientHeight;
      ratio = Math.min(devicePixelRatio, 1.7, 4096 / Math.max(width, height));
      field.width = Math.round(width * ratio);
      field.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      scene?.resize(width, height, ratio);
      request();
    }
    function render(now) {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const dt = Math.max(8, now - then);
      const motion = !still.current;
      speed = motion
        ? Math.max(
            Math.min(0.065, (Math.abs(y - last) / height) * (15 / dt)),
            speed * Math.exp(-dt / 65),
          )
        : 0;
      then = now;
      last = y;
      const progress = y / height;
      const ground = contact.getBoundingClientRect();
      const departure = motion ? clamp(y / home.offsetHeight) : 0;
      const positions = stops.map(({ section, marker }) => {
        const rect = section.getBoundingClientRect();
        const point = marker.getBoundingClientRect();
        // Distance from the settled reading position, in screens.
        const inbound = clamp((rect.top - 80) / Math.max(height - 80, 1));
        const outbound = clamp((height * 0.88 - rect.bottom) / height);
        const approach = motion ? 1 / (1 + 4 * inbound ** 2) : 1;
        const scale = motion ? approach / (1 - 0.8 * outbound) : 1;
        const x = point.left + point.width * 0.5;
        const center = point.top + point.height * 0.5;
        // Keep an approaching planet behind its own section, even when
        // the narrow layout puts the planet above the heading.
        const drift = Math.min(height * 0.67, (center - rect.top) * 0.87);
        return {
          x: width * 0.52 + (x - width * 0.52) * scale,
          y: motion ? center - inbound * drift - outbound ** 2 * height * 0.35 : center,
          r: (point.width / 2) * scale,
          angle: motion ? ((80 - rect.top) / height) * 0.58 : 0,
          alpha: motion
            ? (1 - ease((inbound - 0.47) / 0.48)) * (1 - ease((outbound - 0.1) / 0.64))
            : Number(rect.top < height && rect.bottom > 0),
          reveal: motion ? ease((inbound - 0.12) / 0.75) : 0,
        };
      });
      home.style.setProperty("--departure", departure);
      contact.style.setProperty("--landing", motion ? clamp((ground.top - 70) / height) : 0);
      stops.forEach(({ content }, index) => {
        content.style.setProperty("--approach", positions[index].reveal);
      });
      drawStars(ctx, stars, width, height, motion ? progress * 0.66 : 0, speed);
      const next = positions.some((point) => point.alpha > 0.001);
      if (scene && (next || visible)) scene.paint(positions);
      visible = next;
      if (speed > 0.001) request();
    }
    // Keep the first paint independent of the 3D engine. CSS supplies a
    // static planet for machines with no WebGL, including during loading.
    async function init() {
      try {
        const { createPlanets } = await import("./planets");
        if (disposed) return;
        scene = createPlanets(
          space,
          stops.map(({ section }) => section.dataset.world),
          request,
          (i) => {
            if (!disposed) stops[i].marker.classList.add("ready");
          },
        );
        if (scene) {
          scene.resize(width, height, ratio);
          request();
        }
      } catch {
        // Retain the static maps if the optional renderer is unavailable.
      }
    }
    const observer = new ResizeObserver(resize);
    observer.observe(sky);
    const measure = new ResizeObserver(request);
    measure.observe(document.querySelector("main"));
    resize();
    update.current = request;
    const start = setTimeout(init, 100);
    window.addEventListener("scroll", request, { passive: true });
    return () => {
      disposed = true;
      clearTimeout(start);
      update.current = null;
      window.removeEventListener("scroll", request);
      observer.disconnect();
      measure.disconnect();
      cancelAnimationFrame(frame);
      scene?.dispose();
      stops.forEach(({ marker }) => marker.classList.remove("ready"));
    };
  }, []);
  return (
    <div className="sky" aria-hidden="true" ref={stage}>
      <canvas />
      <canvas />
    </div>
  );
}
