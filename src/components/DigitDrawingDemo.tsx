import { useRef, useState, type PointerEvent } from 'react';
import { predictDigit } from '../data/predictDigit';
import './DigitDrawingDemo.css';

const padSize = 240;
const gridSize = 8;
type Point = { x: number; y: number };
type Prediction = { digit: number; pixels: number[] };

function rasterize(context: CanvasRenderingContext2D): number[] | null {
  const { data } = context.getImageData(0, 0, padSize, padSize);
  let left = padSize;
  let top = padSize;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < padSize; y++) {
    for (let x = 0; x < padSize; x++) {
      if (data[(y * padSize + x) * 4 + 3] < 40) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return null;

  const width = right - left + 1;
  const height = bottom - top + 1;
  // Match the project's centered square crop with a 5% border on either side.
  const side = Math.max(gridSize, Math.floor(Math.max(width, height) * 1.1));
  const squareLeft = left - Math.floor((side - width) / 2);
  const squareTop = top - Math.floor((side - height) / 2);
  const cells = Array.from({ length: gridSize ** 2 }, (_, index) => {
    const column = index % gridSize;
    const row = Math.floor(index / gridSize);
    const x1 = squareLeft + Math.round(column * side / gridSize);
    const x2 = squareLeft + Math.round((column + 1) * side / gridSize);
    const y1 = squareTop + Math.round(row * side / gridSize);
    const y2 = squareTop + Math.round((row + 1) * side / gridSize);
    let total = 0;
    for (let y = Math.max(top, y1); y < Math.min(bottom + 1, y2); y++) {
      for (let x = Math.max(left, x1); x < Math.min(right + 1, x2); x++) {
        const alpha = data[(y * padSize + x) * 4 + 3];
        if (alpha >= 40) total += alpha;
      }
    }
    return total / ((x2 - x1) * (y2 - y1));
  });

  const peak = Math.max(...cells);
  return cells.map(value => value / peak * 16);
}

export function DigitDrawingDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<{ pointerId: number; point: Point } | null>(null);
  const examplePixels = useRef<number[] | null>(null);
  const request = useRef(0);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  function position(event: PointerEvent<HTMLCanvasElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * padSize / bounds.width,
      y: (event.clientY - bounds.top) * padSize / bounds.height,
    };
  }

  function startStroke(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || stroke.current) return;
    const context = event.currentTarget.getContext('2d');
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = position(event);
    stroke.current = { pointerId: event.pointerId, point };
    examplePixels.current = null;
    resetPrediction();
    context.fillStyle = '#fff';
    context.beginPath();
    context.arc(point.x, point.y, 10, 0, Math.PI * 2);
    context.fill();
  }

  function extendStroke(event: PointerEvent<HTMLCanvasElement>) {
    const previous = stroke.current;
    if (previous?.pointerId !== event.pointerId) return;
    const context = event.currentTarget.getContext('2d');
    if (!context) return;
    const point = position(event);
    context.strokeStyle = '#fff';
    context.lineWidth = 20;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(previous.point.x, previous.point.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    previous.point = point;
  }

  function endStroke(event: PointerEvent<HTMLCanvasElement>) {
    if (stroke.current?.pointerId === event.pointerId) stroke.current = null;
  }

  function resetPrediction() {
    request.current++;
    setPrediction(null);
    setMessage('');
    setPending(false);
  }

  function clear() {
    stroke.current = null;
    examplePixels.current = null;
    canvasRef.current?.getContext('2d')?.clearRect(0, 0, padSize, padSize);
    resetPrediction();
  }

  async function classify(useExample = false) {
    const context = canvasRef.current?.getContext('2d');
    if (!context || stroke.current) return;
    const drawing = useExample ? null : examplePixels.current ?? rasterize(context);
    if (!useExample && !drawing) {
      setMessage('Draw a digit first, or try the example.');
      return;
    }

    const submission = ++request.current;
    setPending(true);
    setMessage('');
    try {
      const { digitSvmModel } = await import('../data/digitSvmModel');
      if (submission !== request.current) return;
      const pixels = drawing ?? digitSvmModel.example;
      if (useExample) {
        examplePixels.current = pixels;
        context.clearRect(0, 0, padSize, padSize);
        const size = padSize / gridSize;
        pixels.forEach((pixel, index) => {
          context.fillStyle = `rgba(255, 255, 255, ${pixel / 16})`;
          context.fillRect((index % gridSize) * size, Math.floor(index / gridSize) * size, size, size);
        });
      }
      setPrediction({ digit: predictDigit(pixels, digitSvmModel), pixels });
    } catch {
      if (submission === request.current) setMessage('The digit model could not load. Try again.');
    } finally {
      if (submission === request.current) setPending(false);
    }
  }

  return (
    <section className="digit-demo" aria-labelledby="digit-demo-title">
      <h2 id="digit-demo-title">Draw a digit</h2>
      <p>Draw one large digit from 0 to 9, then select Predict. The SVM reads an 8 × 8 version of your drawing.</p>

      <div className="digit-demo__workspace">
        <div className="digit-demo__pad">
          <canvas
            ref={canvasRef}
            width={padSize}
            height={padSize}
            aria-label="Drawing pad for one handwritten digit"
            onPointerDown={startStroke}
            onPointerMove={extendStroke}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onLostPointerCapture={endStroke}
          />
          <div className="digit-demo__actions">
            <button type="button" className="digit-demo__predict" onClick={() => void classify()} disabled={pending}>Predict</button>
            <button type="button" onClick={clear}>Clear</button>
            <button type="button" onClick={() => void classify(true)} disabled={pending}>Try an example</button>
          </div>
        </div>

        <div className="digit-demo__result">
          <p role="status">
            {pending ? 'Loading the SVM…' : message || (prediction
              ? <>Model prediction <strong className="digit-demo__digit">{prediction.digit}</strong></>
              : 'Your prediction will appear here.')}
          </p>
          {prediction && (
            <figure>
              <div className="digit-demo__pixels" aria-hidden="true">
                {prediction.pixels.map((pixel, index) => <span key={index} style={{ opacity: pixel / 16 }} />)}
              </div>
              <figcaption>8 × 8 model input</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}
