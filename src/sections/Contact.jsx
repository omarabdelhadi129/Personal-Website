import { useState } from "react";
import { Icon } from "../components/Icons";
import { links } from "../content/links";
import "./contact.css";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const email = links.email.slice(7);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(document.querySelector(".email"));
    }
  }
  return (
    <footer id="contact">
      <div className="ground" aria-hidden="true" />
      <div className="frame contact-body">
        <div className="eyebrow mono">Contact</div>
        <h2>
          Let’s connect<span>.</span>
        </h2>
        <div className="email-line">
          <a className="email" href={links.email}>
            {email}
          </a>
          <button
            aria-label={copied ? "Email copied" : "Copy email"}
            onClick={copy}
            title={copied ? "Copied" : "Copy email"}
          >
            <Icon name={copied ? "check" : "copy"} size={19} />
          </button>
          <span role="status" className="copy-feedback">
            {copied ? "Copied" : ""}
          </span>
        </div>
        <div className="contact-links">
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            <Icon name="linkedin" size={18} /> LinkedIn <Icon name="external" size={14} />
          </a>
          <a href={links.github} target="_blank" rel="noreferrer">
            <Icon name="github" size={19} /> GitHub <Icon name="external" size={14} />
          </a>
          <a href={links.resume} download="Omar-Abdelhadi-Resume.pdf">
            <Icon name="file" size={18} /> Download résumé <Icon name="down" size={15} />
          </a>
        </div>
      </div>
      <div className="frame foot-line">
        <img className="logo" alt="" src="/images/logo.svg" />
        <small>© {new Date().getFullYear()} Omar Abdelhadi</small>
        <a href="#home" className="top-link">
          Back to top <Icon name="down" size={16} />
        </a>
      </div>
    </footer>
  );
}
