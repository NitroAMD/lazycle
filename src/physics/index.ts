import { PhysicsBody, PhysicsState } from './types';

const DEFAULT_DT = 1 / 60;
const DEFAULT_FRICTION = 0.02;
const DEFAULT_GRAVITY = { x: 0, y: -9.81, z: 0 };

export function createPhysicsState(
  bodies: PhysicsBody[],
  gravity = DEFAULT_GRAVITY,
  friction = DEFAULT_FRICTION,
  dt = DEFAULT_DT
): PhysicsState {
  return { bodies, gravity, friction, dt };
}

export function integrateVelocity(state: PhysicsState): void {
  for (const body of state.bodies) {
    const accel = body.acceleration ?? { ddx: 0, ddy: 0, ddz: 0 };
    body.velocity.dx += (accel.ddx - body.velocity.dx * state.friction) * state.dt;
    body.velocity.dy += (accel.ddy + state.gravity.y - body.velocity.dy * state.friction) * state.dt;
    body.velocity.dz += (accel.ddz - body.velocity.dz * state.friction) * state.dt;
  }
}

export function integratePosition(state: PhysicsState): void {
  for (const body of state.bodies) {
    body.position.x += body.velocity.dx * state.dt;
    body.position.y += body.velocity.dy * state.dt;
    body.position.z += body.velocity.dz * state.dt;
  }
}

export function step(state: PhysicsState): void {
  integrateVelocity(state);
  integratePosition(state);
}

export function computeSpeed(body: PhysicsBody): number {
  return Math.sqrt(
    body.velocity.dx ** 2 +
    body.velocity.dy ** 2 +
    body.velocity.dz ** 2
  );
}

export function getBodyAngle(body: PhysicsBody): number {
  return Math.atan2(body.velocity.dx, body.velocity.dz);
}
