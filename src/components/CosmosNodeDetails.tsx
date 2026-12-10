import { educationTimeline } from '../data/education';
import { profile } from '../data/profile';
import { getRelatedProjects, type Project } from '../data/projects';
import { skillCategories } from '../data/skills';
import { DataVisualizer } from './DataVisualizer';
import { DatasetDoctorDemo } from './DatasetDoctorDemo';
import { DigitDrawingDemo } from './DigitDrawingDemo';
import { AirQualityForecastDemo } from './AirQualityForecastDemo';
import { RoadSeverityDemo } from './RoadSeverityDemo';

interface CosmosNodeDetailsProps {
  nodeId: string;
  project?: Project;
  onSelectProject: (projectId: string) => void;
  onShowResume: () => void;
}

export function CosmosNodeDetails({ nodeId, project, onSelectProject, onShowResume }: CosmosNodeDetailsProps) {
  if (project) {
    const related = getRelatedProjects(project.id, 3);
    return (
      <div className="cosmos-details">
        <p>{project.longDescription || project.shortDescription}</p>
        <ul className="cosmos-details__tags" aria-label="Technologies">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">Open live demo ↗</a>}
        {project.id === 'dataset-doctor' && <DatasetDoctorDemo />}
        {project.id === 'svm-handwritten-digits' && <DigitDrawingDemo />}
        {project.id === 'air-quality-forecasting' && <AirQualityForecastDemo />}
        {project.id === 'road-accident-severity' && <RoadSeverityDemo />}
        {project.insights?.length ? (
          <section>
            <h2>Key findings</h2>
            <ul>{project.insights.map((insight) => <li key={insight}>{insight}</li>)}</ul>
          </section>
        ) : null}
        {project.learnings?.length ? (
          <section>
            <h2>What I learned</h2>
            <ul>{project.learnings.map((learning) => <li key={learning}>{learning}</li>)}</ul>
          </section>
        ) : null}
        {project.id !== 'dataset-doctor' && project.id !== 'air-quality-forecasting' && project.category !== 'machine-learning' && (
          <details>
            <summary>Interactive data sandbox</summary>
            <DataVisualizer />
          </details>
        )}
        {related.length > 0 && (
          <section>
            <h2>Related nodes</h2>
            <div className="cosmos-details__actions">
              {related.map(({ id, title }) => (
                <button key={id} type="button" className="gback" onClick={() => onSelectProject(id)}>{title}</button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (nodeId === 'skills_hub') {
    return (
      <div className="cosmos-details">
        {skillCategories.map(({ id, title, skills }) => (
          <details key={id}>
            <summary>{title}</summary>
            <ul>
              {skills.map(({ name, description }) => <li key={name}><strong>{name}</strong>{description && <span> — {description}</span>}</li>)}
            </ul>
          </details>
        ))}
      </div>
    );
  }

  if (nodeId === 'education') {
    return (
      <div className="cosmos-details">
        {educationTimeline.map(({ id, title, year, description, coursework }) => (
          <section key={id}>
            <h2>{year} · {title}</h2>
            <p>{description}</p>
            {coursework && <ul className="cosmos-details__tags">{coursework.map(course => <li key={course}>{course}</li>)}</ul>}
          </section>
        ))}
      </div>
    );
  }

  if (nodeId === 'about_me' || nodeId === 'resume_hub') {
    return (
      <div className="cosmos-details">
        {nodeId === 'about_me' && profile.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <p>{profile.university.degree} · {profile.university.fullName}, {profile.university.campus}</p>
        {nodeId === 'resume_hub' && <p>{profile.university.startYear}–{profile.university.endYear}</p>}
      </div>
    );
  }

  if (nodeId === 'contacto') {
    return <button type="button" className="gback" onClick={onShowResume}>View résumé</button>;
  }

  return null;
}
