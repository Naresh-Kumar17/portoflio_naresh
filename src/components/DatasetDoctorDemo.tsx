import { useState } from 'react';
import './DatasetDoctorDemo.css';

const missingCode = -999;
const sample = [
  { order: '1041', split: 'Training', minutes: 12 },
  { order: '1042', split: 'Training', minutes: 18 },
  { order: '1043', split: 'Training', minutes: missingCode },
  { order: '1044', split: 'Training', minutes: 30 },
  { order: '1045', split: 'Training', minutes: 84 },
  { order: '1046', split: 'Held-out', minutes: 150 },
] as const;

const validTrainingTimes = sample
  .filter(({ split, minutes }) => split === 'Training' && minutes !== missingCode)
  .map(({ minutes }) => minutes)
  .sort((left, right) => left - right);
const midpoint = Math.floor(validTrainingTimes.length / 2);
const trainingMedian = validTrainingTimes.length % 2
  ? validTrainingTimes[midpoint]
  : (validTrainingTimes[midpoint - 1] + validTrainingTimes[midpoint]) / 2;

export function DatasetDoctorDemo() {
  const [showRepair, setShowRepair] = useState(false);

  return (
    <section className="dataset-doctor-demo" aria-labelledby="dataset-doctor-demo-title">
      <h2 id="dataset-doctor-demo-title">Repair a missing delivery time</h2>
      <p>
        This sample uses <code>{missingCode}</code> to mark a missing delivery time. Left as a number, it would be
        treated as a real measurement.
      </p>

      <div className="dataset-doctor-demo__views" role="group" aria-label="Dataset view">
        <button type="button" aria-pressed={!showRepair} onClick={() => setShowRepair(false)}>Before repair</button>
        <button type="button" aria-pressed={showRepair} onClick={() => setShowRepair(true)}>After repair</button>
      </div>

      <table>
        <caption>Sample delivery records</caption>
        <thead>
          <tr><th scope="col">Order</th><th scope="col">Split</th><th scope="col">Delivery (min)</th></tr>
        </thead>
        <tbody>
          {sample.map(({ order, split, minutes }) => {
            const missing = minutes === missingCode;

            return (
              <tr key={order}>
                <th scope="row">{order}</th>
                <td>{split}</td>
                <td className={missing ? (showRepair ? 'is-repaired' : 'is-flagged') : undefined}>
                  {missing && showRepair ? trainingMedian : minutes}
                  {missing && <span>{showRepair ? 'Imputed' : 'Missing code'}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="dataset-doctor-demo__result" role="status">
        {showRepair
          ? <>Order 1043 gets <strong>{trainingMedian} min</strong>, the median of the valid training times ({validTrainingTimes.join(', ')}). The held-out row stays at 150 min.</>
          : <>Order 1043 is flagged. Choose <strong>After repair</strong> to see the training-median fix.</>}
      </p>
    </section>
  );
}
