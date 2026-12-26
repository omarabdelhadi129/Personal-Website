import { Icon } from "../../components/Icons";
import { Stack } from "../../components/Stack";
import EdgeLab from "./EdgeLab";

export function ProjectDetail({ project }) {
  return (
    <div className="detail">
      <div className="eyebrow mono">Project file</div>
      <h2>{project.name}</h2>
      <p>{project.description}</p>
      <Stack items={project.stack} />
      {project.demo === "edges" ? (
        <EdgeLab />
      ) : (
        <img className="preview" src={project.image} alt={project.name + " project screenshot"} />
      )}
      <div className="sources">
        <a href={project.url} target="_blank" rel="noreferrer" className="button primary">
          View on GitHub <Icon name="external" size={18} />
        </a>
        {project.demo === "edges" && (
          <a className="notebook" href={project.image} target="_blank" rel="noreferrer">
            Notebook output <Icon name="external" size={15} />
          </a>
        )}
      </div>
    </div>
  );
}
