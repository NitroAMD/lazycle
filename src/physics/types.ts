export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface Velocity {
  dx: number;
  dy: number;
  dz: number;
}

export interface Acceleration {
  ddx: number;
  ddy: number;
  ddz: number;
}

export interface PhysicsBody {
  position: Position;
  velocity: Velocity;
  acceleration?: Acceleration;
  mass: number;
  radius: number;
  angularVelocity?: number;
}

export interface PhysicsState {
  bodies: PhysicsBody[];
  gravity: Vector3;
  friction: number;
  dt: number;
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}
