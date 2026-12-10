import { useState, type PointerEvent } from 'react';
import {
  airQualityBacktest,
  airQualityBacktestInterval,
  airQualityBacktestSource,
  airQualityBacktestStart,
} from '../data/airQualityBacktest';
import './AirQualityForecastDemo.css';

const windows = [24, 48, 72] as const;
const chart = { width: 400, height: 170, left: 33, right: 16, top: 12, bottom: 26 };
const plotWidth = chart.width - chart.left - chart.right;
const plotHeight = chart.height - chart.top - chart.bottom;
const tickStep = 10;
const maxValue = Math.ceil(Math.max(...airQualityBacktest.flat()) / tickStep) * tickStep;
const yTicks = Array.from({ length: maxValue / tickStep + 1 }, (_, index) => index * tickStep);
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const valueFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

export function AirQualityForecastDemo() {
  const [windowHours, setWindowHours] = useState<(typeof windows)[number]>(24);
  const [selected, setSelected] = useState(0);
  const lastIndex = windowHours / airQualityBacktestInterval;
  const rows = airQualityBacktest.slice(0, lastIndex + 1);
  const [actual, forecast] = rows[selected];
  const averageError = rows.reduce((sum, [reference, predicted]) => sum + Math.abs(predicted - reference), 0) / rows.length;
  const x = (index: number) => chart.left + index / lastIndex * plotWidth;
  const y = (value: number) => chart.top + (1 - value / maxValue) * plotHeight;
  const readings = (column: 0 | 1) => rows.map((row, index) => `${x(index)},${y(row[column])}`).join(' ');
  const selectedTime = timeFormat.format(airQualityBacktestStart + selected * airQualityBacktestInterval * 3_600_000);

  function pickPoint(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - left) / width * chart.width - chart.left;
    const index = Math.round(position / plotWidth * lastIndex);
    setSelected(Math.min(lastIndex, Math.max(0, index)));
  }

  return (
    <section className="air-forecast" aria-labelledby="air-forecast-title">
      <h2 id="air-forecast-title">Karachi PM₂.₅ forecast replay</h2>
      <p>Compare SARIMA’s 24-hour-ahead predictions with Open-Meteo CAMS reference values. The controls change the visible window.</p>

      <div className="air-forecast__toolbar">
        <div className="air-forecast__windows" role="group" aria-label="Forecast display window">
          {windows.map(hours => (
            <button
              key={hours}
              type="button"
              aria-pressed={windowHours === hours}
              onClick={() => {
                setWindowHours(hours);
                setSelected(Math.min(selected, hours / airQualityBacktestInterval));
              }}
            >
              {hours} h
            </button>
          ))}
        </div>
        <p>Mean absolute error <strong>{valueFormat.format(averageError)} µg/m³</strong></p>
      </div>

      <figure>
        <figcaption>
          <span>PM₂.₅ (µg/m³)</span>
          <span className="air-forecast__key air-forecast__key--actual">Actual (CAMS)</span>
          <span className="air-forecast__key air-forecast__key--prediction">SARIMA forecast</span>
        </figcaption>
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label={`Actual and forecast PM2.5 over ${windowHours} hours. Use the time slider to inspect individual readings.`}
          onPointerMove={event => { if (event.pointerType === 'mouse') pickPoint(event); }}
          onPointerDown={pickPoint}
        >
          {yTicks.map(tick => (
            <g key={tick} className="air-forecast__axis">
              <line x1={chart.left} x2={chart.width - chart.right} y1={y(tick)} y2={y(tick)} />
              <text x={chart.left - 6} y={y(tick)} textAnchor="end" dominantBaseline="middle">{tick}</text>
            </g>
          ))}
          {[0, windowHours / 2, windowHours].map(hour => (
            <text key={hour} className="air-forecast__axis" x={x(hour / airQualityBacktestInterval)}
              y={chart.height - 8} textAnchor="middle">
              {hour === 0 ? 'Start' : `+${hour} h`}
            </text>
          ))}
          <line className="air-forecast__crosshair" x1={x(selected)} x2={x(selected)} y1={chart.top} y2={y(0)} />
          <polyline className="air-forecast__line air-forecast__line--actual" points={readings(0)} />
          <polyline className="air-forecast__line air-forecast__line--prediction" points={readings(1)} />
          <circle className="air-forecast__dot--actual" cx={x(selected)} cy={y(actual)} r="3" />
          <circle className="air-forecast__dot--prediction" cx={x(selected)} cy={y(forecast)} r="3" />
        </svg>
      </figure>

      <label className="air-forecast__slider">
        <span>Inspect a reading</span>
        <input type="range" min={0} max={lastIndex} step={1} value={selected}
          aria-valuetext={`${selectedTime} PKT. Actual ${actual}; forecast ${forecast} micrograms per cubic meter`}
          onChange={event => setSelected(Number(event.target.value))} />
      </label>
      <dl className="air-forecast__reading">
        <div><dt>Karachi time</dt><dd>{selectedTime} PKT</dd></div>
        <div><dt>Actual</dt><dd>{valueFormat.format(actual)} µg/m³</dd></div>
        <div><dt>Forecast</dt><dd>{valueFormat.format(forecast)} µg/m³</dd></div>
        <div><dt>Absolute error</dt><dd>{valueFormat.format(Math.abs(forecast - actual))} µg/m³</dd></div>
      </dl>
      <p className="air-forecast__source">
        Historical backtest · July 2026. Actual values are CAMS model estimates.
        {' '}<a href={airQualityBacktestSource} target="_blank" rel="noopener noreferrer">View source data ↗</a>
      </p>
    </section>
  );
}
