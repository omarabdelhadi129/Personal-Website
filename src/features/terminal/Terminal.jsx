import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icons";
import { experiences } from "../../content/experience";
import { projects } from "../../content/projects";
import { links } from "../../content/links";
import "./terminal.css";

const commands = {
  help: "Show all commands",
  about: "Meet Omar",
  experience: "Read the flight log",
  projects: "Browse project files",
  scan: "Try edge detection",
  stack: "List tools and languages",
  contact: "Find my contact details",
  resume: "View my résumé",
  orbit: "Explore satellite orbits",
  clear: "Clear this terminal",
  exit: "Return to the site",
};

function Output({ command, openProject }) {
  switch (command.toLowerCase()) {
    case "help":
    case "ls":
      return (
        <div className="help">
          {Object.entries(commands).map(([cmd, desc]) => (
            <div key={cmd}>
              <b>{cmd}</b>
              {desc}
            </div>
          ))}
        </div>
      );
    case "whoami":
    case "about":
      return (
        <>
          I’m Omar Abdelhadi, a software developer in Ottawa. I build tools for satellite data analysis
          at the Canadian Space Division. Try <b>orbit</b> to see how a fictional satellite’s altitude
          changes its path.
        </>
      );
    case "experience":
      return experiences.map((job) => (
        <p key={job.company}>
          <b>{job.company}</b> / {job.role}
          <br />
          {job.dates}
          <br />
          {job.summary}
        </p>
      ));
    case "projects":
      return projects.map((project, i) => (
        <p key={project.name}>
          <button onClick={() => openProject(project)}>
            {i + 1}. {project.name} ↗
          </button>
          <br />
          {project.summary}
        </p>
      ));
    case "stack":
      return [...new Set([...experiences, ...projects].flatMap((item) => item.stack))].join(" · ");
    case "contact":
      return (
        <>
          <a href={links.email}>{links.email.slice(7)}</a> ·{" "}
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>{" "}
          ·{" "}
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </>
      );
    case "resume":
    case "résumé":
      return (
        <a href={links.resume} target="_blank" rel="noreferrer">
          Open Omar’s résumé (PDF) ↗
        </a>
      );
    case "hello":
    case "hi":
      return "Hello, Earth! Signal received.";
    case "sudo":
      return "Nice try, mission control.";
    default:
      return (
        <>
          Unknown command. Type <b>help</b> for options.
        </>
      );
  }
}

export default function Terminal({ onClose, openOrbit, openProject }) {
  const [log, setLog] = useState([]);
  const [value, setValue] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef(null);
  const screen = useRef(null);
  useEffect(() => {
    input.current.focus({ preventScroll: true });
    screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  function run(text) {
    const cmd = text.trim();
    if (!cmd) return;
    if (cmd.toLowerCase() === "scan")
      return openProject(projects.find((project) => project.demo === "edges"));
    if (["exit", "quit"].includes(cmd.toLowerCase())) return onClose();
    if (["orbit", "launch"].includes(cmd.toLowerCase())) return openOrbit();
    setLog(cmd.toLowerCase() === "clear" ? [] : [...log.slice(-49), cmd]);
    setValue("");
    setCursor(0);
  }
  function history(e) {
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const next = Math.max(0, Math.min(log.length, cursor + (e.key === "ArrowUp" ? 1 : -1)));
      setValue(log[log.length - next] ?? "");
      setCursor(next);
    } else if (e.key === "Tab" && value && !e.shiftKey) {
      const match = Object.keys(commands).filter((cmd) => cmd.startsWith(value.toLowerCase()));
      if (match.length === 1 && match[0] !== value) {
        e.preventDefault();
        setValue(match[0]);
      }
    }
  }

  return (
    <div className="terminal">
      <div className="terminal-head mono">
        <Icon name="terminal" /> Mission terminal
      </div>
      <div className="terminal-log" ref={screen} role="log">
        <p className="boot">OA-01 / Ground station connected</p>
        <p>
          Welcome to Omar’s portfolio. Type <b>help</b> for commands or <b>orbit</b> to launch the
          simulator.
        </p>
        {log.map((cmd, i) => (
          <div key={i}>
            <div className="prompt">
              <b>guest@oa ~ $</b> {cmd}
            </div>
            <Output command={cmd} openProject={openProject} />
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        <label htmlFor="command">guest@oa ~ $</label>
        <input
          id="command"
          aria-label="Terminal command"
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={history}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          maxLength={128}
        />
        <button aria-label="Run command">
          <Icon name="arrow" size={18} />
        </button>
      </form>
      <div className="quick">
        {["help", "scan", "projects", "orbit", "clear"].map((cmd) => (
          <button key={cmd} onClick={() => run(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
