import { useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, Eraser, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import './DigitLab.css';

type DigitModel = {
  coefficients: number[][];
  intercepts: number[];
  samples: { digit: number; pixels: number[] }[];
};

const size = 192;
const gridSize = 8;

function readDigit(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!;
  const { data } = context.getImageData(0, 0, size, size);
  let left = size;
  let top = size;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[(y * size + x) * 4 + 3] < 32) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return null;

  const width = right - left + 1;
  const height = bottom - top + 1;
  const reduced = document.createElement('canvas');
  reduced.width = reduced.height = gridSize;
  const reducedContext = reduced.getContext('2d')!;
  const scale = 6 / Math.max(width, height);
  const scaledWidth = Math.max(1, Math.round(width * scale));
  const scaledHeight = Math.max(1, Math.round(height * scale));
  reducedContext.drawImage(canvas, left, top, width, height,
    Math.floor((gridSize - scaledWidth) / 2), Math.floor((gridSize - scaledHeight) / 2),
    scaledWidth, scaledHeight);
  const pixels = reducedContext.getImageData(0, 0, gridSize, gridSize).data;
  return Array.from({ length: gridSize ** 2 }, (_, index) => pixels[index * 4 + 3] / 255);
}

export function DigitLab() {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const sampleIndex = useRef(0);
  const [model, setModel] = useState<DigitModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [pixels, setPixels] = useState<number[] | null>(null);
  const [sampleDigit, setSampleDigit] = useState<number | null>(null);

  async function openLab() {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    if (model || loading) return;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}digit-model.json`);
      if (!response.ok) throw new Error('Digit model is unavailable');
      setModel(await response.json() as DigitModel);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function draw(event: PointerEvent<HTMLCanvasElement>, start: boolean) {
    if (start && (pointer.current || event.button !== 0)) return;
    if (!start && pointer.current?.id !== event.pointerId) return;
    const surface = event.currentTarget;
    const rect = surface.getBoundingClientRect();
    const x = (event.clientX - rect.left) * size / rect.width;
    const y = (event.clientY - rect.top) * size / rect.height;
    const context = surface.getContext('2d')!;

    if (start) {
      surface.setPointerCapture(event.pointerId);
      if (sampleDigit !== null) clear();
      context.fillStyle = '#e0d8ff';
      context.beginPath();
      context.arc(x, y, 10, 0, Math.PI * 2);
      context.fill();
    } else if (pointer.current) {
      context.strokeStyle = '#e0d8ff';
      context.lineWidth = 20;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(pointer.current.x, pointer.current.y);
      context.lineTo(x, y);
      context.stroke();
    }
    pointer.current = { id: event.pointerId, x, y };
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setPixels(readDigit(event.currentTarget));
  }

  function clear() {
    canvas.current?.getContext('2d')?.clearRect(0, 0, size, size);
    setPixels(null);
    setSampleDigit(null);
  }

  function loadSample() {
    if (!canvas.current || !model) return;
    const sample = model.samples[sampleIndex.current % model.samples.length];
    sampleIndex.current++;
    const context = canvas.current.getContext('2d')!;
    const cellSize = size / gridSize;
    clear();
    sample.pixels.forEach((value, index) => {
      context.fillStyle = `rgba(224, 216, 255, ${value})`;
      context.fillRect(index % gridSize * cellSize, Math.floor(index / gridSize) * cellSize, cellSize, cellSize);
    });
    setPixels(sample.pixels);
    setSampleDigit(sample.digit);
  }

  const guesses = model && pixels
    ? model.coefficients.map((weights, digit) => ({
      digit,
      score: weights.reduce((total, weight, index) => total + weight * pixels[index], model.intercepts[digit]),
    })).sort((a, b) => b.score - a.score)
    : [];

  return (
    <>
      <button className="cosmos-intro__featured" type="button" onClick={openLab}>
        Try the digit lab <ArrowRight size={16} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="digit-lab" aria-labelledby="digit-lab-title">
        <div className="digit-lab__header">
          <div>
            <p className="digit-lab__eyebrow">Handwritten digit recognition</p>
            <h2 id="digit-lab-title">Draw a digit</h2>
          </div>
          <button className="digit-lab__close" type="button" aria-label="Close digit lab"
            onClick={() => dialog.current?.close()} autoFocus><X size={20} /></button>
        </div>
        <p className="digit-lab__description">Draw a number from 0 to 9, or load a test sample and see how a linear SVM reads it.</p>
        <div className="digit-lab__grid">
          <div>
            <canvas ref={canvas} width={size} height={size} className="digit-lab__canvas"
              aria-label="Drawing area" onPointerDown={(event) => draw(event, true)}
              onPointerMove={(event) => draw(event, false)}
              onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} />
            <div className="digit-lab__actions">
              <button type="button" onClick={loadSample} disabled={!model}>Load sample</button>
              <button type="button" onClick={clear}><Eraser size={15} aria-hidden="true" /> Clear</button>
            </div>
          </div>
          <div className="digit-lab__results" aria-live="polite">
            <div className="digit-lab__eyebrow">Model prediction</div>
            {guesses.length > 0 ? (
              <>
                <strong className="digit-lab__prediction">{guesses[0].digit}</strong>
                {sampleDigit !== null && <p>Sample label: {sampleDigit}</p>}
                <div className="digit-lab__eyebrow">Input seen by the model</div>
                <div className="digit-lab__pixels" aria-hidden="true">
                  {pixels?.map((value, index) => <span key={index} style={{ opacity: 0.12 + value * 0.88 }} />)}
                </div>
                <p>Other guesses: {guesses.slice(1, 3).map((guess) => guess.digit).join(', ')}</p>
              </>
            ) : <p>{loading ? 'Loading model…' : error ? 'The model could not load.' : 'Draw or load a sample to see a prediction.'}</p>}
            {error && <button type="button" onClick={openLab}>Retry</button>}
          </div>
        </div>
        <Link className="digit-lab__case-study" to="/projects/svm-handwritten-digits"
          onClick={() => dialog.current?.close()}>Read the SVM case study <ArrowRight size={16} aria-hidden="true" /></Link>
      </dialog>
    </>
  );
}
