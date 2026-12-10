export const airQualityBacktestSource =
  'https://github.com/Naresh-Kumar17/Air_Quality_Forcasating-/blob/cfe9e45b0b0ebb7291516d37b9bec24c3e9c8f4b/results/backtest_24h.csv';

export const airQualityBacktestStart = Date.parse('2026-07-10T04:00:00+05:00');
export const airQualityBacktestInterval = 3;

// First 72 hours of time, real, and sarima_24h data, sampled every three hours.
// Each row contains the CAMS reference value followed by the SARIMA forecast.
export const airQualityBacktest = [
  [16.2, 19.39],
  [16.5, 21.76],
  [23.4, 26.02],
  [25.1, 26.45],
  [25.1, 24.13],
  [32.6, 26.89],
  [23.6, 22.39],
  [16.8, 19.76],
  [14.3, 17.82],
  [16.5, 19.05],
  [25.3, 24.74],
  [26.7, 25.53],
  [25.1, 24.00],
  [25.7, 28.58],
  [17.9, 21.81],
  [17.6, 18.37],
  [17.2, 16.64],
  [19.0, 18.56],
  [26.9, 25.26],
  [27.2, 25.95],
  [29.4, 24.09],
  [33.5, 25.85],
  [29.6, 20.00],
  [16.7, 18.48],
  [13.2, 17.54],
] as const;
