import { lazy, Suspense, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Modal } from "./components/Modal";
import { Landing } from "./sections/Landing";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { Contact } from "./sections/Contact";
import Journey from "./features/journey/Journey";
import Terminal from "./features/terminal/Terminal";
import { ProjectDetail } from "./features/projects/ProjectDetail";

const OrbitView = lazy(() => import("./features/orbit/OrbitView"));

export default function App() {
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setPaused(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const [panel, show] = useState(null);
  const close = () => show(null);
  const openTerminal = () => show({ kind: "console", label: "Mission terminal" });
  const openOrbit = () => show({ kind: "orbit", label: "OA-01 orbit simulator" });
  const openProject = (project) => show({ kind: "project", label: project.name, project });
  useEffect(() => {
    function shortcut(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat)
          show((current) =>
            current?.kind === "console" ? null : { kind: "console", label: "Mission terminal" },
          );
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return (
    <>
      <Journey paused={paused} />
      <Header openTerminal={openTerminal} />
      <main>
        <Landing openOrbit={openOrbit} paused={paused} setPaused={setPaused} />
        <About openOrbit={openOrbit} />
        <Experience />
        <Projects openProject={openProject} />
      </main>
      <Contact />
      {panel && (
        <Modal key={panel.kind} {...panel} onClose={close}>
          {panel.kind === "console" && (
            <Terminal onClose={close} openOrbit={openOrbit} openProject={openProject} />
          )}
          {panel.kind === "project" && <ProjectDetail project={panel.project} />}
          {panel.kind === "orbit" && (
            <Suspense fallback={<div className="loading mono">Loading orbit simulator…</div>}>
              <OrbitView />
            </Suspense>
          )}
        </Modal>
      )}
    </>
  );
}
