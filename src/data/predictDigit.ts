type DigitModel = typeof import('./digitSvmModel').digitSvmModel;

export function predictDigit(pixels: readonly number[], model: DigitModel) {
  const scaled = pixels.map((pixel, index) => pixel * model.scale[index] + model.offset[index]);
  const kernel = model.vectors.map(vector => {
    const distance = vector.reduce((sum, value, index) => sum + (value - scaled[index]) ** 2, 0);
    return Math.exp(-model.gamma * distance);
  });

  const offsets = [0];
  for (const count of model.counts) offsets.push(offsets[offsets.length - 1] + count);

  // LIBSVM stores each class pair in slices of two coefficient rows.
  const votes = model.classes.map(() => 0);
  let pair = 0;
  for (let left = 0; left < votes.length; left++) {
    for (let right = left + 1; right < votes.length; right++) {
      let score = model.intercepts[pair++];
      for (let i = offsets[left]; i < offsets[left + 1]; i++) {
        score += model.coefficients[right - 1][i] * kernel[i];
      }
      for (let i = offsets[right]; i < offsets[right + 1]; i++) {
        score += model.coefficients[left][i] * kernel[i];
      }
      votes[score > 0 ? left : right]++;
    }
  }

  return model.classes[votes.indexOf(Math.max(...votes))];
}
