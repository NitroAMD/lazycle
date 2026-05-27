import { describe, it, expect } from 'vitest';
import {
  checkWallCollision,
  checkSphereCollision,
  checkHeadOnCollision,
  checkTrailCollision,
} from '../../src/collision/index';
import type { Position } from '../../src/physics/types';

describe('checkWallCollision', () => {
  it('returns null when inside bounds', () => {
    const pos: Position = { x: 0, y: 25, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).toBeNull();
  });

  it('detects left wall', () => {
    const pos: Position = { x: -49.5, y: 25, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).not.toBeNull();
    expect(result!.type).toBe('wall');
  });

  it('detects right wall', () => {
    const pos: Position = { x: 49.5, y: 25, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).not.toBeNull();
    expect(result!.type).toBe('wall');
  });

  it('detects bottom wall', () => {
    const pos: Position = { x: 0, y: 0.5, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).not.toBeNull();
  });

  it('detects top wall', () => {
    const pos: Position = { x: 0, y: 49.5, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).not.toBeNull();
  });

  it('respects radius offset', () => {
    const pos: Position = { x: -48, y: 25, z: 0 };
    const result = checkWallCollision(pos, 1);
    expect(result).toBeNull();
    const pos2: Position = { x: -50, y: 25, z: 0 };
    const result2 = checkWallCollision(pos2, 1);
    expect(result2).not.toBeNull();
  });
});

describe('checkSphereCollision', () => {
  it('returns true when spheres overlap', () => {
    const posA: Position = { x: 0, y: 0, z: 0 };
    const posB: Position = { x: 1, y: 0, z: 0 };
    expect(checkSphereCollision(posA, 1, posB, 1)).toBe(true);
  });

  it('returns false when spheres are far apart', () => {
    const posA: Position = { x: 0, y: 0, z: 0 };
    const posB: Position = { x: 10, y: 0, z: 0 };
    expect(checkSphereCollision(posA, 1, posB, 1)).toBe(false);
  });

  it('returns true when touching at boundary', () => {
    const posA: Position = { x: 0, y: 0, z: 0 };
    const posB: Position = { x: 2, y: 0, z: 0 };
    expect(checkSphereCollision(posA, 1, posB, 1)).toBe(true);
  });
});

describe('checkHeadOnCollision', () => {
  it('returns true when bodies are close enough', () => {
    const posA: Position = { x: 0, y: 0, z: 0 };
    const posB: Position = { x: 1.5, y: 0, z: 0 };
    expect(checkHeadOnCollision(posA, 1, posB, 1)).toBe(true);
  });

  it('returns false when bodies are far', () => {
    const posA: Position = { x: 0, y: 0, z: 0 };
    const posB: Position = { x: 5, y: 0, z: 0 };
    expect(checkHeadOnCollision(posA, 1, posB, 1)).toBe(false);
  });
});

describe('checkTrailCollision', () => {
  it('returns null when position is far from trail', () => {
    const trail: Position[] = [{ x: 0, y: 0, z: 0 }];
    const pos: Position = { x: 10, y: 10, z: 10 };
    const result = checkTrailCollision(trail, pos, 1, true);
    expect(result).toBeNull();
  });

  it('detects collision when position is on trail', () => {
    const trail: Position[] = [{ x: 0, y: 0, z: 0 }];
    const pos: Position = { x: 0.5, y: 0, z: 0 };
    const result = checkTrailCollision(trail, pos, 1, true);
    expect(result).not.toBeNull();
    expect(result!.type).toBe('wall_self');
  });

  it('returns wall_other for non-self collision', () => {
    const trail: Position[] = [{ x: 0, y: 0, z: 0 }];
    const pos: Position = { x: 0.5, y: 0, z: 0 };
    const result = checkTrailCollision(trail, pos, 1, false);
    expect(result).not.toBeNull();
    expect(result!.type).toBe('wall_other');
  });
});
