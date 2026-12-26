// A small graphic for each project, built from the shapes of its data.
export function Diagram({ index }) {
  return (
    <svg viewBox="0 0 360 200" className="diagram" fill="none" aria-hidden="true">
      {index === 0 && (
        <g transform="translate(180,100)">
          <path d="M-106 0Q0-116 106 0Q0 116-106 0Z" />
          <circle r="56" />
          <circle r="24" stroke="var(--accent)" />
          {Array.from({ length: 110 }, (_, i) => (
            <path
              key={i}
              opacity={0.4 + 0.6 * Math.sin(i * 7) ** 2}
              d={`M0 ${28 + (i % 13)}V${51 - (i % 5)}`}
              transform={`rotate(${(360 * i) / 110})`}
            />
          ))}
          <path className="crosshair" d="M-127 0H127M0-79V79" strokeDasharray="3 6" />
          <path
            d="M-90-42v-20h20M70-62h20v20M90 42v20H70M-70 62h-20V42"
            stroke="var(--accent)"
            strokeWidth="2"
          />
        </g>
      )}
      {index === 1 && (
        <g>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              className={i === 0 ? "beat" : undefined}
              key={i}
              d="M30 100h32q10-15 20 0h20l9 10 11-64 12 91 9-37h9q14-32 30 0h22q10-15 20 0h18l9 10 11-64 12 91 9-37h9q14-32 30 0h8"
              transform={`translate(0 ${i * 4 - 12})`}
              opacity={1 - i * 0.11}
              stroke={i === 0 ? "var(--accent)" : undefined}
              strokeWidth={i === 0 ? 2 : 0.65}
            />
          ))}
          <circle cx="122" cy="34" r="4" stroke="none" fill="var(--accent)" />
        </g>
      )}
      {index === 2 && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(180 ${61 + i * 33})`}>
              <path
                d="M-74 0 0-32 74 0 0 32ZM-74 0v10L0 42l74-32V0M0 32v10"
                fill="#0d1014"
                stroke={i === 1 ? "var(--accent)" : undefined}
              />
              <path d="m22 27 34-15m-34 12 34-15" stroke="var(--accent)" />
              {[0, 1, 2].map((j) => (
                <circle key={j} cx={-60 + j * 9} cy={11 + j * 4} r="1.2" />
              ))}
            </g>
          ))}
          <path
            className="packets"
            d="M105 100H48M255 100h57M105 67H81L58 44M255 133h24l23 23M105 133H81l-23 23M255 67h24l23-23"
            strokeDasharray="4 4"
          />
          {[44, 100, 156].map((y) => (
            <g key={y} stroke="var(--accent)">
              <circle cx={y === 100 ? 44 : 56} cy={y} r="4" />
              <circle cx={y === 100 ? 316 : 304} cy={y} r="4" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
