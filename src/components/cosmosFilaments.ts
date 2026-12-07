export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

type Axis = keyof WorldPoint;
type ScreenPoint = [number, number, number];
type Project = (x: number, y: number, z: number, out?: ScreenPoint) => ScreenPoint;

export interface FilamentNode extends WorldPoint {
  id: string;
  r: number;
}

export interface FilamentOccluder {
  x: number;
  y: number;
  depth: number;
  radius: number;
}

const axes: Axis[] = ['x', 'y', 'z'];
const TAU = Math.PI * 2;
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

export function createFilament(
  start: FilamentNode, end: FilamentNode, sourceColor: string, destinationColor: string, phase: number,
) {
  const position = { ...end };
  const target: WorldPoint = { ...end };
  const velocity: WorldPoint = { x: 0, y: 0, z: 0 };
  const acceleration = { ...velocity };
  const lag = { ...velocity };
  const stiffness = 156;
  const damping = 19.5;
  const decay = damping / 2;
  const frequency = Math.sqrt(stiffness - decay * decay);
  const base = { x: end.x - start.x, y: end.y - start.y, z: end.z - start.z };
  const length = Math.hypot(base.x, base.y, base.z);
  const horizontal = Math.hypot(base.x, base.y) || 1;
  const nx = -base.y / horizontal;
  const ny = base.x / horizontal;
  const colors = [destinationColor, sourceColor, destinationColor, sourceColor, destinationColor];
  const a: ScreenPoint = [0, 0, 0];
  const b: ScreenPoint = [0, 0, 0];
  const sample: ScreenPoint = [0, 0, 0];
  let state: 'attached' | 'captured' | 'returning' = 'attached';
  let energy = 0;
  let influence = 0;
  let glow = 0;
  let hoverTension = 0;
  let flow = phase / TAU;
  let pulseAt = -Infinity;
  let pulseDirection = 1;
  let launchAt = -Infinity;

  function proximity(x: number, y: number, project: Project, radius: number) {
    project(start.x, start.y, start.z, a);
    project(end.x, end.y, end.z, b);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0.12, 1);
    const distance = Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy);
    const falloff = clamp(1 - distance / (radius * (state === 'captured' ? 1.36 : 1)));
    return falloff * falloff * (
      0.8 + clamp(b[2], 0.65, 1.7) * 0.20 + Math.min(end.r, 1.4) * 0.09 + u * 0.12
    ) + (falloff > 0 && state === 'captured' ? 0.18 : 0);
  }

  function pulse(at: number, from: string) {
    pulseAt = at;
    pulseDirection = from === start.id ? 1 : -1;
  }

  function advance(
    dt: number, time: number, destination: WorldPoint | undefined, speed: number,
    nearby: number, focused: number, related: boolean, reduced: boolean,
  ) {
    if (destination && !reduced) {
      if (state !== 'captured') launchAt = time;
      state = 'captured';
    } else if (state === 'captured') {
      state = 'returning';
    }
    const goal = state === 'captured' && destination ? destination : end;
    // Closed-form damped oscillator preserves momentum across target changes and frame rates.
    const sin = Math.sin(frequency * dt);
    const cos = Math.cos(frequency * dt);
    const envelope = Math.exp(-decay * dt);
    const smoothing = 1 - Math.exp(-dt * 9);
    for (const axis of axes) {
      target[axis] = goal[axis];
      if (reduced) {
        position[axis] = end[axis];
        velocity[axis] = acceleration[axis] = lag[axis] = 0;
        continue;
      }
      const displacement = position[axis] - target[axis];
      const oldVelocity = velocity[axis];
      const sineCoefficient = (oldVelocity + decay * displacement) / frequency;
      position[axis] = target[axis] + envelope * (displacement * cos + sineCoefficient * sin);
      velocity[axis] = envelope * (oldVelocity * cos - (decay * sineCoefficient + frequency * displacement) * sin);
      acceleration[axis] = stiffness * (target[axis] - position[axis]) - damping * velocity[axis];
      lag[axis] += (clamp(velocity[axis] * 0.075, -3.5, 3.5) - lag[axis]) * smoothing;
    }

    const motion = Math.hypot(velocity.x, velocity.y, velocity.z);
    const reconnected = !reduced && state === 'returning' && motion < 0.13 &&
      Math.hypot(position.x - end.x, position.y - end.y, position.z - end.z) < 0.028;
    if (reconnected || reduced) state = 'attached';
    if (reconnected) pulse(time - 0.47, start.id);
    if (reduced) {
      pulseAt = launchAt = -Infinity;
    }
    energy += ((reduced ? 0 : clamp(motion * 0.052 + (destination ? speed * 0.7 : 0))) - energy) * smoothing;
    influence += ((reduced ? 0 : nearby) - influence) * smoothing;
    glow += (focused - glow) * (reduced ? 1 : smoothing);
    hoverTension += ((!reduced && related ? 1 : 0) - hoverTension) * smoothing;
    flow = (flow + dt * (0.21 + energy * 0.9)) % 1;
    return reconnected;
  }

  function draw(
    ctx: CanvasRenderingContext2D, project: Project, occluders: FilamentOccluder[],
    time: number, quality: number, light: boolean, reduced: boolean, fade: number,
  ) {
    project(start.x, start.y, start.z, a);
    project(position.x, position.y, position.z, b);
    const depth = clamp((a[2] + b[2]) / 2, 0.6, 1.5);
    const activity = reduced ? 0 : energy;
    const active = state !== 'attached';
    const visibility = clamp((0.24 + glow * 0.34 + activity * 0.18 + influence * 0.16) * depth) * fade;
    const bow = clamp(length * 0.09, 0.8, 2.4);
    const projectedLength = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const samples = quality === 2 ? clamp(Math.ceil(projectedLength / 8), 24, 52)
      : quality === 1 ? 18 : 12;
    const lastFiber = reduced || quality === 0 && !active ? 0 : quality === 2 || active && quality === 1 ? 2 : 1;
    const waveTime = reduced ? 0 : time;
    const moving = state === 'captured';
    const wave = pulseDirection > 0 ? (time - pulseAt) / 0.55 : 1 - (time - pulseAt) / 0.55;
    const traceStrength = wave > 0 && wave < 1 ? Math.sin(Math.PI * wave) : 0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function projectFiber(u: number, fiber: number, original = false) {
      const taper = Math.sin(Math.PI * u);
      const twist = u * TAU * 1.08 + phase + waveTime * (0.48 + fiber * 0.042) + fiber * 0.48;
      const twistWidth = fiber * (0.52 + activity * 0.84);
      const ripple = reduced || original ? 0 : Math.sin(u * 15 - waveTime * 3.4 + phase) * (0.18 + influence * 0.55);
      const travelingWave = original ? 0 : traceStrength * Math.exp(-90 * (u - wave) ** 2) * 0.7;
      const tension = original ? 1 : 1 - hoverTension * 0.36;
      const arch = taper * (bow * tension + ripple + twistWidth * Math.cos(twist) + travelingWave);
      const curl = taper * (0.36 + twistWidth * Math.sin(twist)) * tension;
      const trail = original || reduced ? 0 : taper * u * (0.9 + fiber * 0.24);
      const tip = original ? end : position;
      project(
        start.x + (tip.x - start.x) * u + nx * arch - lag.x * trail,
        start.y + (tip.y - start.y) * u + ny * arch - lag.y * trail,
        start.z + (tip.z - start.z) * u + curl - lag.z * trail,
        sample,
      );
    }

    function occluded() {
      for (const node of occluders) {
        if (sample[2] > node.depth + 0.002 || Math.abs(sample[0] - node.x) >= node.radius) continue;
        const dx = sample[0] - node.x;
        const dy = sample[1] - node.y;
        if (dx * dx + dy * dy < node.radius * node.radius) return true;
      }
      return false;
    }

    function stroke(fiber: number, alpha: number, original = false) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colors[fiber + 2];
      ctx.lineWidth = (fiber === 0 ? 0.83 : 0.56) * clamp(depth, 0.75, 1.45);
      ctx.beginPath();
      let visible = false;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        projectFiber(u, fiber, original);
        const nextVisible = !occluded();
        const x = sample[0], y = sample[1];
        if (i > 0 && visible !== nextVisible) {
          let low = (i - 1) / samples, high = u;
          // Refine where the projected path crosses a node core to avoid gaps at slow quality tiers.
          for (let step = 0; step < 4; step++) {
            const mid = (low + high) / 2;
            projectFiber(mid, fiber, original);
            if (!occluded() === visible) low = mid;
            else high = mid;
          }
          projectFiber(visible ? low : high, fiber, original);
          if (visible) ctx.lineTo(sample[0], sample[1]);
          else ctx.moveTo(sample[0], sample[1]);
        }
        if (nextVisible && i === 0) ctx.moveTo(x, y);
        else if (nextVisible) ctx.lineTo(x, y);
        visible = nextVisible;
      }
      ctx.stroke();
    }

    const departure = Math.hypot(position.x - end.x, position.y - end.y, position.z - end.z);
    const imprint = clamp(departure / 2.8) * (0.14 + glow * 0.055) * fade;
    if (imprint > 0.015) stroke(0, imprint, true);
    for (let fiber = -lastFiber; fiber <= lastFiber; fiber++) {
      const opacity = fiber === 0 ? 1 : lastFiber === 1 ? 0.56 : 0.36;
      stroke(fiber, visibility * opacity * (light ? 1.05 : 1));
    }
    if (reduced || quality === 0) return;

    function spark(u: number, fiber: number, alpha: number, size: number) {
      if (alpha < 0.02) return;
      projectFiber(u, fiber);
      if (occluded()) return;
      ctx.fillStyle = colors[fiber + 2];
      ctx.globalAlpha = clamp(alpha) * fade;
      ctx.beginPath();
      ctx.arc(sample[0], sample[1], size * depth, 0, TAU);
      ctx.fill();
    }

    const count = activity > 0.32 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const u = (flow + i / 3) % 1;
      spark(u, i === 0 ? 0 : i === 1 ? -1 : 1, Math.sin(Math.PI * u) * (0.24 + glow * 0.23 + activity * 0.44), 0.85);
      if (quality === 2 && activity > 0.4 && u > 0.036) spark(u - 0.036, i - 1, activity * 0.25, 0.48);
    }
    if (traceStrength > 0) spark(wave, 0, traceStrength * 0.96, 1.55);
    const launch = clamp(1 - (time - launchAt) / 0.34);
    spark(0.045, 0, launch * 0.72, 1.2);
    if (moving) spark(1, 0, 0.12 + activity * 0.42, 1.28);
  }

  return { start, end, proximity, advance, draw, pulse };
}
