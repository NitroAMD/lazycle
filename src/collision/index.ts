import { Position } from '../physics/types';
import { CollisionEvent } from './types';

export interface ArenaBounds {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

const DEFAULT_ARENA: ArenaBounds = {
  minX: -50,
  minY: 0,
  minZ: -50,
  maxX: 50,
  maxY: 50,
  maxZ: 50,
};

export function checkWallCollision(
  position: Position,
  radius: number,
  arena: ArenaBounds = DEFAULT_ARENA
): CollisionEvent | null {
  const minX = arena.minX + radius;
  const maxX = arena.maxX - radius;
  const minZ = arena.minZ + radius;
  const maxZ = arena.maxZ - radius;

  if (position.x < minX) {
    return { type: 'wall', position: { x: minX, y: position.y, z: position.z } };
  }
  if (position.x > maxX) {
    return { type: 'wall', position: { x: maxX, y: position.y, z: position.z } };
  }
  if (position.z < minZ) {
    return { type: 'wall', position: { x: position.x, y: position.y, z: minZ } };
  }
  if (position.z > maxZ) {
    return { type: 'wall', position: { x: position.x, y: position.y, z: maxZ } };
  }

  return null;
}

export function checkSphereCollision(
  bodyA_pos: Position,
  bodyA_radius: number,
  bodyB_pos: Position,
  bodyB_radius: number
): boolean {
  const dx = bodyB_pos.x - bodyA_pos.x;
  const dy = bodyB_pos.y - bodyA_pos.y;
  const dz = bodyB_pos.z - bodyA_pos.z;
  const distance = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
  const minDistance = bodyA_radius + bodyB_radius;
  return distance <= minDistance;
}

export function checkHeadOnCollision(
  bodyA_pos: Position,
  bodyA_radius: number,
  bodyB_pos: Position,
  bodyB_radius: number,
  epsilon: number = 0.1
): boolean {
  const dx = bodyB_pos.x - bodyA_pos.x;
  const dy = bodyB_pos.y - bodyA_pos.y;
  const dz = bodyB_pos.z - bodyA_pos.z;
  const distance = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
  const sumOfRadii = bodyA_radius + bodyB_radius;
  return distance <= sumOfRadii + epsilon;
}

export function checkTrailCollision(
  trail: Position[],
  position: Position,
  radius: number,
  isSelf: boolean
): CollisionEvent | null {
  const threshold = isSelf ? radius * 0.8 : radius;
  for (const point of trail) {
    const dx = point.x - position.x;
    const dy = point.y - position.y;
    const dz = point.z - position.z;
    const dist = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
    if (dist <= threshold) {
      return {
        type: isSelf ? 'wall_self' : 'wall_other',
        position: { x: point.x, y: point.y, z: point.z },
      };
    }
  }
  return null;
}
