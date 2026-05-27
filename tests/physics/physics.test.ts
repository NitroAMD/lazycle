import { describe, it, expect, vi } from 'vitest';
import {
  createPhysicsState,
  integrateVelocity,
  integratePosition,
  step,
  computeSpeed,
  getBodyAngle,
} from '../../src/physics/index';
import type { PhysicsBody } from '../../src/physics/types';

describe('createPhysicsState', () => {
  it('creates state with default values', () => {
    const state = createPhysicsState([]);
    expect(state.gravity).toEqual({ x: 0, y: -9.81, z: 0 });
    expect(state.friction).toBe(0.02);
    expect(state.dt).toBe(1 / 60);
  });

  it('creates state with custom values', () => {
    const state = createPhysicsState([], { x: 0, y: 0, z: 0 }, 0.1, 0.016);
    expect(state.gravity).toEqual({ x: 0, y: 0, z: 0 });
    expect(state.friction).toBe(0.1);
    expect(state.dt).toBe(0.016);
  });
});

describe('integrateVelocity', () => {
  it('applies gravity to velocity', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 0, dy: 0, dz: 0 },
      mass: 1,
      radius: 1,
    };
    const state = createPhysicsState([body]);
    integrateVelocity(state);

    expect(body.velocity.dy).toBeCloseTo(-9.81 * (1 / 60));
    expect(body.velocity.dx).toBeCloseTo(0);
    expect(body.velocity.dz).toBeCloseTo(0);
  });

  it('applies acceleration to velocity', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 0, dy: 0, dz: 0 },
      acceleration: { ddx: 10, ddy: 0, ddz: 0 },
      mass: 1,
      radius: 1,
    };
    const state = createPhysicsState([body]);
    integrateVelocity(state);

    expect(body.velocity.dx).toBeCloseTo(10 * (1 / 60));
  });
});

describe('integratePosition', () => {
  it('updates position by velocity times dt', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 12, dy: 0, dz: 0 },
      mass: 1,
      radius: 1,
    };
    const state = createPhysicsState([body]);
    integratePosition(state);

    expect(body.position.x).toBeCloseTo(12 * (1 / 60));
  });
});

describe('step', () => {
  it('integrates velocity then position', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 100, z: 0 },
      velocity: { dx: 0, dy: 0, dz: 0 },
      mass: 1,
      radius: 1,
    };
    const state = createPhysicsState([body]);
    step(state);

    expect(body.position.y).toBeLessThan(100);
  });
});

describe('computeSpeed', () => {
  it('returns zero for stationary body', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 0, dy: 0, dz: 0 },
      mass: 1,
      radius: 1,
    };
    expect(computeSpeed(body)).toBeCloseTo(0);
  });

  it('returns correct speed for moving body', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 3, dy: 4, dz: 0 },
      mass: 1,
      radius: 1,
    };
    expect(computeSpeed(body)).toBeCloseTo(5);
  });
});

describe('getBodyAngle', () => {
  it('returns correct angle from velocity vector', () => {
    const body: PhysicsBody = {
      position: { x: 0, y: 0, z: 0 },
      velocity: { dx: 0, dy: 0, dz: 1 },
      mass: 1,
      radius: 1,
    };
    expect(getBodyAngle(body)).toBeCloseTo(0);
  });
});
