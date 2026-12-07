"""Train the browser demo and export its weights and held-out samples.

Run with: uv run --no-project --with scikit-learn python scripts/export_digit_model.py
"""

import json
from pathlib import Path

import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.svm import LinearSVC


def fit_to_grid(image):
    """Crop the ink and fit it inside a centered six-pixel box on an 8×8 grid."""
    rows, columns = np.where(image >= 2)
    crop = image[rows.min() : rows.max() + 1, columns.min() : columns.max() + 1]
    height, width = crop.shape
    scale = 6 / max(width, height)
    new_height = max(1, int(height * scale + 0.5))
    new_width = max(1, int(width * scale + 0.5))

    def sample_weights(source, target):
        edges = np.linspace(0, source, target + 1)
        pixels = np.arange(source)
        overlap = np.minimum(edges[1:, None], pixels + 1) - np.maximum(
            edges[:-1, None], pixels
        )
        return np.maximum(overlap, 0) / (source / target)

    resized = sample_weights(height, new_height) @ crop @ sample_weights(width, new_width).T
    grid = np.zeros((8, 8))
    top, left = (8 - new_height) // 2, (8 - new_width) // 2
    grid[top : top + new_height, left : left + new_width] = resized / 16
    return grid.ravel()


def main():
    digits = load_digits()
    inputs = np.array([fit_to_grid(image) for image in digits.images])
    train, test, train_labels, test_labels = train_test_split(
        inputs, digits.target, test_size=0.25, stratify=digits.target, random_state=42
    )
    model = LinearSVC(random_state=42).fit(train, train_labels)
    predictions = model.predict(test)
    samples = []
    for digit in model.classes_:
        index = np.flatnonzero((test_labels == digit) & (predictions == digit))[0]
        samples.append({"digit": int(digit), "pixels": test[index].round(5).tolist()})
    # Include an authentic model error so the lab also demonstrates a limitation.
    index = np.flatnonzero(predictions != test_labels)[0]
    samples.insert(2, {"digit": int(test_labels[index]), "pixels": test[index].round(5).tolist()})
    output = {
        "coefficients": model.coef_.round(6).tolist(),
        "intercepts": model.intercept_.round(6).tolist(),
        "samples": samples,
    }
    destination = Path(__file__).resolve().parents[1] / "public" / "digit-model.json"
    destination.write_text(json.dumps(output, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Held-out accuracy: {(predictions == test_labels).mean():.1%} ({len(test)} samples)")


if __name__ == "__main__":
    main()
