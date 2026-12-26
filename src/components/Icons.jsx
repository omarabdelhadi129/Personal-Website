import { faGithub, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";
import { links } from "../content/links";

const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  external: "M5 19 19 5M6 5h13v13",
  down: "M12 3v17m-7-7 7 7 7-7",
  close: "M5 5l14 14M5 19 19 5",
  plus: "M4 12h16M12 4v16",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.3",
  menu: "M2 8h20M2 16h20",
  terminal: "m3 5 7 7-7 7m10 0h8",
  mail: "M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Zm-1 2 9 6.7 9-6.7",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Zm-5.3 0a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0Z",
  copy: "M8 8h13v13H8zM4 16H3V3h13v1",
  check: "m4 12 5 5L20 6",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l13-8z",
  file: "M5 2h9l5 5v15H5V2Zm9 1v5h5M8.5 12H15m-6.5 4H15",
};

export function Icon({ name, size = 20 }) {
  const brand = { github: faGithub, linkedin: faLinkedinIn }[name]?.icon;
  return brand ? (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${brand[0]} ${brand[1]}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={brand[4]} />
    </svg>
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Socials() {
  return (
    <div className="socials">
      <a href={links.github} aria-label="GitHub" target="_blank" rel="noreferrer">
        <Icon name="github" size={23} />
      </a>
      <a href={links.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
        <Icon name="linkedin" size={21} />
      </a>
      <a href={links.email} aria-label="Email Omar">
        <Icon name="mail" size={24} />
      </a>
    </div>
  );
}
