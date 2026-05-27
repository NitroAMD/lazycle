import { Position } from '../physics/types';

export interface LightcycleState {
  id: string;
  color: string;
  position: Position;
  trail: Position[];
  alive: boolean;
  speed: number;
  turnAngle: number;
}

export interface GameState {
  phase: 'waiting' | 'racing' | 'finished';
  players: LightcycleState[];
  winnerId?: string;
  startTime?: number;
  elapsed: number;
  maxRacers: number;
}

export interface PlayerInput {
  playerId: string;
  turn: 'left' | 'right' | 'straight';
  speedBoost?: boolean;
}

export type PlayerAction = {
  type: 'TURN' | 'BOOST' | 'RESPAWN' | 'RESET';
} & Partial<PlayerInput>;
