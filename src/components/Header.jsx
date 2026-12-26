import { useEffect, useRef, useState } from "react";
import { links } from "../content/links";
import { Icon } from "./Icons";
import "./header.css";

const sections = ["Home", "About", "Experience", "Projects", "Contact"];

export function Header({ openTerminal }) {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    const targets = sections.map((name) => document.getElementById(name.toLowerCase()));
    function update() {
      setScrolled(window.scrollY > 40);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
      const visible = targets.filter(
        (el) => el.getBoundingClientRect().top <= window.innerHeight * 0.38,
      );
      setActive(atEnd ? "contact" : (visible.at(-1)?.id ?? "home"));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    function escape(e) {
      if (e.key === "Escape") {
        setMenu(false);
        toggle.current.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu]);

  return (
    <header
      className={`site-head ${scrolled || menu ? "solid" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
      }}
    >
      <div className="frame head-inner">
        <a href="#home" aria-label="Omar Abdelhadi home" onClick={() => setMenu(false)}>
          <img className="logo" src="/images/logo.svg" alt="" />
        </a>
        <div className="nav-tools">
          <button
            className="terminal-key"
            aria-label="Open terminal"
            title="Terminal (⌘ K / Ctrl K)"
            aria-keyshortcuts="Meta+K Control+K"
            onClick={() => {
              setMenu(false);
              openTerminal();
            }}
          >
            <Icon name="terminal" size={18} /> <span>Terminal</span>
          </button>
          <a
            className="resume-key"
            href={links.resume}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenu(false)}
          >
            Résumé <Icon name="external" size={16} />
          </a>
          <button
            ref={toggle}
            className="menu-key"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="navigation"
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? "close" : "menu"} size={26} />
          </button>
        </div>
        <nav id="navigation" aria-label="Main" className={menu ? "show" : ""}>
          {sections.map((name) => (
            <a
              href={"#" + name.toLowerCase()}
              key={name}
              aria-current={active === name.toLowerCase() ? "location" : undefined}
              onClick={() => setMenu(false)}
            >
              {name}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
