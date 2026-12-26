import { Icon } from "../components/Icons";
import { Stack } from "../components/Stack";
import { projects } from "../content/projects";
import { Diagram } from "../features/projects/Diagram";
import "../features/projects/projects.css";

export function Projects({ openProject }) {
  return (
    <section className="frame block" id="projects" data-world="saturn">
      <div className="planet-point" aria-hidden="true" />
      <div className="arrival">
        <div className="eyebrow mono">Selected work</div>
        <h2>
          Projects<span>.</span>
        </h2>
        <div className="projects">
          {projects.map((project, i) => (
            <article key={project.name}>
              <div className="visual">
                <Diagram index={i} />
              </div>
              <div className="project-copy">
                <h3>
                  <button onClick={() => openProject(project)}>
                    {project.name}
                    <Icon name="external" />
                  </button>
                </h3>
                <p>{project.summary}</p>
                <Stack items={project.stack} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
