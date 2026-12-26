import { Icon } from "../components/Icons";
import { Stack } from "../components/Stack";
import { experiences } from "../content/experience";

export function Experience() {
  return (
    <section className="frame block" id="experience" data-world="mars">
      <div className="planet-point" aria-hidden="true" />
      <div className="arrival history">
        <div id="work" className="eyebrow mono">
          Flight log
        </div>
        <h2>
          Experience<span>.</span>
        </h2>
        {experiences.map((job, i) => (
          <details className="job" key={job.company} open={i === 0}>
            <summary>
              <span className="dates mono">{job.dates}</span>
              <span className="company">{job.company}</span>
              <span className="role">{job.role}</span>
              <Icon name="plus" size={24} />
            </summary>
            <div className="job-body">
              <ul>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Stack items={job.stack} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
