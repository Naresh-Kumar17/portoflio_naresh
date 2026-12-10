import { useState } from 'react';
import { roadSeverityScenarios } from '../data/roadSeverityScenarios';
import './RoadSeverityDemo.css';

const { weather, surfaces, times, severeScores } = roadSeverityScenarios;
const formatScore = new Intl.NumberFormat('en', {
  style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1,
});

export function RoadSeverityDemo() {
  const [weatherIndex, setWeather] = useState(0);
  const [surfaceIndex, setSurface] = useState(0);
  const [timeIndex, setTime] = useState(1);
  const index = (weatherIndex * surfaces.length + surfaceIndex) * times.length + timeIndex;
  const severeScore = severeScores[index];
  const isSevere = severeScore > 0.5;

  return (
    <section className="road-severity-demo" aria-labelledby="road-severity-title">
      <h2 id="road-severity-title">Explore crash severity</h2>
      <p>Change the conditions of a sample injury crash to see how the project’s Random Forest classifies it.</p>

      <div className="road-severity-demo__controls">
        <label>
          Weather
          <select value={weatherIndex} onChange={event => setWeather(Number(event.target.value))}>
            {weather.map((label, index) => <option key={label} value={index}>{label}</option>)}
          </select>
        </label>
        <label>
          Road surface
          <select value={surfaceIndex} onChange={event => setSurface(Number(event.target.value))}>
            {surfaces.map((label, index) => <option key={label} value={index}>{label}</option>)}
          </select>
        </label>
        <label>
          Time of day
          <select value={timeIndex} onChange={event => setTime(Number(event.target.value))}>
            {times.map((label, index) => <option key={label} value={index}>{label}</option>)}
          </select>
        </label>
      </div>

      <div className="road-severity-demo__result" role="status">
        <p>Predicted severity <strong>{isSevere ? 'Severe (serious or fatal)' : 'Slight'}</strong></p>
        <div className="road-severity-demo__score">
          <span>Slight score <strong>{formatScore.format(1 - severeScore)}</strong></span>
          <span>Severe score <strong>{formatScore.format(severeScore)}</strong></span>
        </div>
        <div className="road-severity-demo__bar" aria-hidden="true">
          <span style={{ width: `${(1 - severeScore) * 100}%` }} />
        </div>
      </div>

      <p className="road-severity-demo__note">
        The scenario holds other inputs fixed, including two vehicles on a 30 mph urban single carriageway.
        Evening and night assume lit streetlights.
        These scores describe an educational model trained on a 50/50 sample of reported UK injury crashes.
      </p>
    </section>
  );
}
