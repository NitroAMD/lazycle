export interface NetworkMessage {
  type: 'STATE_UPDATE' | 'INPUT' | 'JOIN' | 'LEAVE' | 'SYNC' | 'ERROR';
  payload: unknown;
  timestamp: number;
  playerId?: string;
}

export interface StateUpdatePayload {
  players: PlayerState[];
  arena: ArenaState;
}

export interface PlayerState {
  id: string;
  color: string;
  position: [number, number, number];
  trail: [number, number, number][];
  alive: boolean;
}

export interface ArenaState {
  bounds: [number, number, number, number, number, number];
  timestamp: number;
}

export interface InputPayload {
  playerId: string;
  turn: 'left' | 'right' | 'straight';
  timestamp: number;
}

export interface SyncPayload {
  serverTime: number;
  clientTime: number;
  latency: number;
}
