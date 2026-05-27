import { Position } from '../physics/types';

export interface BoundingBox {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

export interface CollisionEvent {
  type: 'wall' | 'wall_self' | 'wall_other' | 'head_on';
  position: Position;
  bodyId?: string;
}

export enum CollisionType {
  None = 0,
  Wall = 1,
  WallSelf = 2,
  WallOther = 4,
  HeadOn = 8,
}
