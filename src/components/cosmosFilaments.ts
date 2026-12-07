export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

type Project = (x: number, y: number, z: number) => [number, number, number];

const strands = [-1, -0.5, 0, 0.5, 1];
const origin: WorldPoint = { x: 0, y: 0, z: 0 };
const axes = ['x', 'y', 'z'] as const;
const sampleCount = 12;

export function createFilament(start: WorldPoint, end: WorldPoint, color: string, phase: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = -dy / length;
  const normalY = dx / length;
  const fibers = strands.map(() => ({ offset: { ...origin }, velocity: { ...origin } }));
  const samples = new Float64Array((sampleCount + 1) * 2);

  function distanceTo(x: number, y: number, project: Project) {
    const [ax, ay] = project(start.x, start.y, start.z);
    const [bx, by] = project(end.x, end.y, end.z);
    const dx = bx - ax;
    const dy = by - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - (ax + u * dx), y - (ay + u * dy));
  }

  function draw(
    ctx: CanvasRenderingContext2D,
    project: Project,
    options: {
      time: number;
      dt: number;
      target?: WorldPoint;
      focused: boolean;
      light: boolean;
      reduced: boolean;
      openPulse?: number;
    },
  ) {
    const { time, dt, focused, light, reduced, openPulse, target = origin } = options;
    const [ax, ay] = project(start.x, start.y, start.z);
    const [bx, by] = project(end.x, end.y, end.z);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 0.65;
    ctx.globalAlpha = focused ? 0.31 : 0.23;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    const steps = Math.max(1, Math.ceil(dt * 120));
    const step = dt / steps;
    for (const [index, fiber] of fibers.entries()) {
      const { offset, velocity } = fiber;
      // Different response rates make the outer strands lag during quick reversals.
      const stiffness = 130 + index * 34;
      const damping = 2 * Math.sqrt(stiffness) * 0.88;
      for (const axis of axes) {
        if (reduced) {
          offset[axis] = velocity[axis] = 0;
        } else {
          for (let i = 0; i < steps; i++) {
            velocity[axis] += ((target[axis] - offset[axis]) * stiffness - velocity[axis] * damping) * step;
            offset[axis] += velocity[axis] * step;
          }
        }
      }

      const separation = Math.min(0.46, Math.hypot(velocity.x, velocity.y, velocity.z) * 0.018);
      const spread = strands[index] * (0.38 + separation);
      const flare = strands[index] * separation;
      ctx.globalAlpha = focused ? (light ? 0.54 : 0.48) : (light ? 0.30 : 0.25);
      ctx.lineWidth = index === 2 && focused ? 1 : 0.64;
      ctx.beginPath();
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const bow = Math.sin(Math.PI * u) * (0.32 + spread);
        const pull = u * u;
        const [x, y] = project(
          start.x + dx * u + normalX * bow + (offset.x + normalX * flare) * pull,
          start.y + dy * u + normalY * bow + (offset.y + normalY * flare) * pull,
          start.z + (end.z - start.z) * u + offset.z * pull,
        );
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        if (index === 2) {
          samples[i * 2] = x;
          samples[i * 2 + 1] = y;
        }
      }
      ctx.stroke();
    }

    const idlePulse = ((time + phase) % 5.4) / 1.35;
    const pulse = openPulse ?? idlePulse;
    if (!reduced && pulse > 0 && pulse < 1) {
      const p = pulse * sampleCount;
      const i = Math.floor(p) * 2;
      const fraction = p % 1;
      const x = samples[i] + (samples[i + 2] - samples[i]) * fraction;
      const y = samples[i + 1] + (samples[i + 3] - samples[i + 1]) * fraction;
      const opening = openPulse !== undefined;
      ctx.globalAlpha = Math.sin(Math.PI * pulse) * (opening ? 0.95 : 0.68);
      ctx.beginPath();
      ctx.arc(x, y, opening ? 2.5 : 1.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return { end, distanceTo, draw };
}
