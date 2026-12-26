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
  const slowLag = { ...velocity };
  const stiffness = 148 + Math.sin(phase) * 16;
  const damping = 20 + Math.cos(phase) * 1.4;
  const decay = damping / 2;
  const frequency = Math.sqrt(stiffness - decay * decay);
  let nx = 0, ny = 0, bow = 0;
  const darken = (color: string) => color.replace(/[a-f0-9]{2}/gi,
    channel => Math.round(parseInt(channel, 16) * 0.58).toString(16).padStart(2, '0'));
  const lightStroke = darken(destinationColor);
  const strandColor = (fiber: number) => fiber % 2 === 0 ? destinationColor : sourceColor;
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

  function updateAnchors() {
    const x = end.x - start.x;
    const y = end.y - start.y;
    const horizontal = Math.hypot(x, y) || 1;
    nx = -y / horizontal;
    ny = x / horizontal;
    bow = clamp(Math.hypot(x, y, end.z - start.z) * 0.09, 0.8, 2.4);
    if (state === 'attached') {
      for (const axis of axes) {
        position[axis] = end[axis];
        velocity[axis] = 0;
      }
    }
  }
  updateAnchors();

  function waveAt(time: number) {
    const progress = (time - pulseAt) / 0.55;
    return pulseDirection > 0 ? progress : 1 - progress;
  }

  function projectFiber(
    project: Project, u: number, fiber: number, time: number, wave: number,
    waveStrength: number, resting: boolean, reduced: boolean,
  ) {
    const taper = Math.sin(Math.PI * u);
    const tip = resting ? end : position;
    const tension = resting ? 1 : 1 - hoverTension * 0.36;
    const ripple = reduced ? 0 : Math.sin(u * 15 - time * 3.4 + phase) * (0.24 + influence * 0.56);
    const pulse = waveStrength ? waveStrength * Math.exp(-90 * (u - wave) ** 2) * 0.7 : 0;
    const twist = u * TAU * 1.08 + phase + time * (0.48 + fiber * 0.06) + fiber * 0.39;
    const width = fiber * (0.59 + energy * 0.83);
    const arch = taper * (bow * tension + ripple + width * Math.cos(twist) + pulse);
    const curl = taper * (0.36 + width * Math.sin(twist)) * tension;
    const trailing = resting || reduced ? 0 : taper * (1 + fiber * 0.12);
    const nearAnchor = trailing * (1 - u);
    const nearTip = trailing * u;
    project(
      start.x + (tip.x - start.x) * u + nx * arch - slowLag.x * nearAnchor - lag.x * nearTip,
      start.y + (tip.y - start.y) * u + ny * arch - slowLag.y * nearAnchor - lag.y * nearTip,
      start.z + (tip.z - start.z) * u + curl - slowLag.z * nearAnchor - lag.z * nearTip,
      sample,
    );
  }

  function distanceToCurve(x: number, y: number, project: Project, time: number, resting: boolean) {
    const wave = waveAt(time);
    const strength = wave > 0 && wave < 1 ? Math.sin(Math.PI * wave) : 0;
    projectFiber(project, 0, 0, time, wave, strength, resting, false);
    let previousX = sample[0], previousY = sample[1], nearest = Infinity;
    for (let i = 1; i <= 12; i++) {
      projectFiber(project, i / 12, 0, time, wave, strength, resting, false);
      const dx = sample[0] - previousX, dy = sample[1] - previousY;
      const px = x - previousX, py = y - previousY;
      const u = clamp((px * dx + py * dy) / (dx * dx + dy * dy || 1));
      nearest = Math.min(nearest, (px - u * dx) ** 2 + (py - u * dy) ** 2);
      previousX = sample[0];
      previousY = sample[1];
    }
    return Math.sqrt(nearest);
  }

  function proximity(x: number, y: number, project: Project, time: number, radius: number) {
    const captured = state === 'captured';
    const restingDistance = distanceToCurve(x, y, project, time, true);
    const depth = sample[2];
    const limit = captured ? radius * 1.38 : radius;
    // Bound the reach of a moving filament by its original branch.
    if (restingDistance >= limit) return 0;
    const liveDistance = state === 'attached' ? restingDistance : distanceToCurve(x, y, project, time, false);
    const distance = restingDistance * 0.8 + Math.min(liveDistance, restingDistance) * 0.2;
    const falloff = clamp(1 - distance / limit);
    return falloff * falloff * (0.8 + clamp(depth, 0.65, 1.7) * 0.2 + Math.min(end.r, 1.4) * 0.09) +
      (captured ? 0.24 : 0.025);
  }

  function pulse(at: number, from: string) {
    pulseAt = at;
    pulseDirection = from === start.id ? 1 : -1;
  }

  function advance(
    dt: number, time: number, destination: WorldPoint | undefined, speed: number,
    nearby: number, focused: number, related: boolean, reduced: boolean, pointerVelocity?: WorldPoint,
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
    const smoothing = 1 - Math.exp(-dt * 10);
    const slowResponse = 1 - Math.exp(-dt * 5.5);
    for (const axis of axes) {
      target[axis] = goal[axis];
      if (reduced) {
        position[axis] = end[axis];
        velocity[axis] = acceleration[axis] = lag[axis] = slowLag[axis] = 0;
        continue;
      }
      const displacement = position[axis] - target[axis];
      const oldVelocity = velocity[axis];
      const sineCoefficient = (oldVelocity + decay * displacement) / frequency;
      position[axis] = target[axis] + envelope * (displacement * cos + sineCoefficient * sin);
      velocity[axis] = envelope * (oldVelocity * cos - (decay * sineCoefficient + frequency * displacement) * sin);
      acceleration[axis] = stiffness * (target[axis] - position[axis]) - damping * velocity[axis];
      const trail = clamp(velocity[axis] * 0.10 + (pointerVelocity?.[axis] ?? 0) * 0.055, -6, 6);
      lag[axis] += (trail - lag[axis]) * smoothing;
      slowLag[axis] += (lag[axis] * 1.28 - slowLag[axis]) * slowResponse;
    }

    const motion = Math.hypot(velocity.x, velocity.y, velocity.z);
    const reconnected = !reduced && state === 'returning' && motion < 0.13 &&
      Math.hypot(position.x - end.x, position.y - end.y, position.z - end.z) < 0.028;
    if (reconnected || reduced) state = 'attached';
    if (reconnected) pulse(time - 0.47, start.id);
    if (reduced) {
      pulseAt = launchAt = -Infinity;
    }
    energy += ((reduced ? 0 : clamp(motion * 0.045 + (destination ? 0.40 + speed * 0.55 : 0))) - energy) * smoothing;
    influence += ((reduced ? 0 : nearby) - influence) * smoothing;
    glow += (focused - glow) * (reduced ? 1 : smoothing);
    hoverTension += ((!reduced && related ? 1 : 0) - hoverTension) * smoothing;
    flow = (flow + dt * (0.21 + energy * 0.9)) % 1;
    return reconnected;
  }

  function draw(
    ctx: CanvasRenderingContext2D, project: Project, occluders: FilamentOccluder[],
    time: number, quality: number, light: boolean, reduced: boolean, fade: number, path: number[],
  ) {
    project(start.x, start.y, start.z, a);
    project(position.x, position.y, position.z, b);
    const depth = clamp((a[2] + b[2]) / 2, 0.6, 1.5);
    const activity = reduced ? 0 : energy;
    const active = state !== 'attached';
    const visibility = clamp((0.55 + glow * 0.30 + activity * 0.42 + influence * 0.21) * depth) * fade;
    const projectedLength = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const samples = active ? (quality === 2 ? clamp(Math.ceil(projectedLength / 7), 32, 56)
      : quality === 1 ? 26 : 18) : quality === 0 ? 12 : 20;
    const lastFiber = reduced ? 0 : active ? (quality === 2 ? 4 : quality === 1 ? 3 : 1)
      : quality > 0 && glow > 0.16 ? 1 : 0;
    const waveTime = reduced ? 0 : time;
    const moving = state === 'captured';
    const wave = waveAt(time);
    const traceStrength = wave > 0 && wave < 1 ? Math.sin(Math.PI * wave) : 0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function sampleStrand(u: number, fiber: number, original = false) {
      projectFiber(project, u, fiber, waveTime, wave, original ? 0 : traceStrength, original, reduced);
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
      const primary = fiber === 0 && !original;
      ctx.globalAlpha = primary ? Math.max(alpha, (light ? 0.8 : 0.66) * fade) : alpha;
      ctx.strokeStyle = light && primary ? lightStroke : strandColor(fiber);
      ctx.lineWidth = (fiber === 0 ? 1.65 : 0.85) * clamp(depth, 0.9, 1.45);
      ctx.beginPath();
      let previousX = 0, previousY = 0;
      let visible = false;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        sampleStrand(u, fiber, original);
        // Reuse projected centerline segments for label placement.
        if (fiber === 0 && !original) {
          if (i > 0) path.push(previousX, previousY, sample[0], sample[1]);
          previousX = sample[0];
          previousY = sample[1];
        }
        const nextVisible = !occluded();
        const x = sample[0], y = sample[1];
        if (i > 0 && visible !== nextVisible) {
          let low = (i - 1) / samples, high = u;
          // Refine where the projected path crosses a node core to avoid gaps at slow quality tiers.
          for (let step = 0; step < 4; step++) {
            const mid = (low + high) / 2;
            sampleStrand(mid, fiber, original);
            if (!occluded() === visible) low = mid;
            else high = mid;
          }
          sampleStrand(visible ? low : high, fiber, original);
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
      const opacity = fiber === 0 ? 1 : 0.57 - Math.abs(fiber) * 0.075;
      stroke(fiber, visibility * opacity * (light ? 1.05 : 1));
    }
    if (reduced || quality === 0 && !active && traceStrength === 0) return;

    function spark(u: number, fiber: number, alpha: number, size: number) {
      if (alpha < 0.02) return;
      sampleStrand(u, fiber);
      if (occluded()) return;
      ctx.fillStyle = strandColor(fiber);
      ctx.globalAlpha = clamp(alpha) * fade;
      ctx.beginPath();
      ctx.arc(sample[0], sample[1], size * depth, 0, TAU);
      ctx.fill();
    }

    const count = active && quality > 0 ? 4 : 1;
    for (let i = 0; i < count; i++) {
      const u = (flow + i / count) % 1;
      const fiber = i === 0 ? 0 : i % 2 === 0 ? -lastFiber : lastFiber;
      spark(u, fiber, Math.sin(Math.PI * u) * (0.24 + glow * 0.23 + activity * 0.44), 0.85);
      if (quality === 2 && activity > 0.4 && u > 0.036) spark(u - 0.036, fiber, activity * 0.25, 0.48);
    }
    if (traceStrength > 0) spark(wave, 0, traceStrength * 0.96, 1.55);
    const launch = clamp(1 - (time - launchAt) / 0.34);
    spark(0.045, 0, launch * 0.72, 1.2);
    if (moving) spark(1, 0, 0.12 + activity * 0.42, 1.28);
  }

  return { start, end, updateAnchors, proximity, advance, draw, pulse };
}
