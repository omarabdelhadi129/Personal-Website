import { useEffect, useRef, useState } from "react";
import "./edge.css";

// Cache the expensive parts of Canny. Only hysteresis changes as the slider moves.
function findPeaks({ data, width: w, height: h }) {
  const n = w * h;
  const gray = new Float32Array(n);
  const blur = new Float32Array(n);
  const magnitude = new Float32Array(n);
  const direction = new Int32Array(n);
  const peaks = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const p = 4 * i;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  // Binomial Gaussian blur, followed by horizontal and vertical Sobel filters.
  const row = (i) => gray[i - 1] + 2 * gray[i] + gray[i + 1];
  for (let i = w + 1; i < n - w - 1; i++) {
    blur[i] = (row(i - w) + 2 * row(i) + row(i + w)) / 16;
  }
  const offsets = [1, w + 1, w, w - 1];
  for (let i = 2 * w + 2; i < n - 2 * w - 2; i++) {
    const a = blur[i + w + 1] - blur[i - w - 1];
    const b = blur[i + w - 1] - blur[i - w + 1];
    const dx = a - b + 2 * (blur[i + 1] - blur[i - 1]);
    const dy = a + b + 2 * (blur[i + w] - blur[i - w]);
    magnitude[i] = Math.sqrt(dx * dx + dy * dy);
    direction[i] = offsets[Math.round((Math.atan2(dy, dx) * 4) / Math.PI) & 3];
  }
  // Non-maximum suppression along the local gradient.
  for (let y = 3; y < h - 3; y++) {
    for (let i = y * w + 3; i < (y + 1) * w - 3; i++) {
      const d = direction[i];
      if (magnitude[i] > magnitude[i - d] && magnitude[i] >= magnitude[i + d]) peaks[i] = magnitude[i];
    }
  }
  return peaks;
}

function traceEdges(peaks, high, image) {
  const { width: w, data } = image;
  const neighbors = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  const stack = [];
  // Start at strong edges, then keep weak edges only if connected to them.
  for (let i = 0; i < peaks.length; i++) {
    if (peaks[i] < high || data[i * 4]) continue;
    stack.push(i);
    data.fill(255, i * 4, i * 4 + 4);
    while (stack.length) {
      const pixel = stack.pop();
      for (const offset of neighbors) {
        const j = pixel + offset;
        if (peaks[j] >= high * 0.4 && !data[j * 4]) {
          stack.push(j);
          data.fill(255, j * 4, j * 4 + 4);
        }
      }
    }
  }
}

export default function EdgeLab() {
  const canvas = useRef(null);
  const [peaks, setPeaks] = useState(null);
  const [threshold, setThreshold] = useState(95);
  const [split, setSplit] = useState(46);

  function analyze(event) {
    const { width, height } = canvas.current;
    const ctx = canvas.current.getContext("2d");
    ctx.fillStyle = "#050608";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(event.currentTarget, 0, 0, width, height);
    setPeaks(findPeaks(ctx.getImageData(0, 0, width, height)));
  }

  useEffect(() => {
    if (!peaks) return;
    const { width, height } = canvas.current;
    const image = new ImageData(width, height);
    traceEdges(peaks, threshold, image);
    canvas.current.getContext("2d").putImageData(image, 0, 0);
  }, [peaks, threshold]);

  return (
    <figure className="edge-lab" aria-label="Browser demo of Canny edge detection">
      <div className="edge-preview">
        <div className="edge-scan" style={{ "--split": split + "%" }}>
          <img src="/images/oa-01.webp" alt="OA-01 satellite" onLoad={analyze} />
          <canvas ref={canvas} width="540" height="360" aria-hidden="true" />
          <input
            type="range"
            value={split}
            aria-label="Compare original and detected edges"
            aria-valuetext={`${split}% original, ${100 - split}% edges`}
            onChange={(e) => setSplit(e.target.valueAsNumber)}
          />
          <div className="edge-line" aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="m11 10-4 4 4 4m6-8 4 4-4 4" />
            </svg>
          </div>
        </div>
        <span>Original</span>
        <span>Canny edges</span>
      </div>
      <label>
        Threshold
        <input
          type="range"
          min="10"
          max="240"
          value={threshold}
          onChange={(e) => setThreshold(e.target.valueAsNumber)}
        />
        <span>{threshold}</span>
      </label>
    </figure>
  );
}
