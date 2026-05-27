// ========================
// Network Protocol — message types and frames
// ========================

export enum MessageType {
  // Lobby / Matchmaking
  LOBBY_JOIN = 'lobby_join',
  LOBBY_LEAVE = 'lobby_leave',
  LOBBY_LIST = 'lobby_list',
  LOBBY_READY = 'lobby_ready',
  LOBBY_START = 'lobby_start',

  // Game State Sync
  FRAME_INPUT = 'frame_input',
  FRAME_SYNC = 'frame_sync',
  STATE_SNAPSHOT = 'snapshot',

  // Game Events
  PLAYER_CRASH = 'player_crash',
  GAME_OVER = 'game_over',
  ROUND_RESULT = 'round_result',

  // Control / Heartbeat
  PING = 'ping',
  PONG = 'pong',
  ERROR = 'error',
}

export interface NetworkMessage {
  type: MessageType;
  payload: unknown;
}

// --- Lobby messages ---

export interface LobbyPlayer {
  id: string;
  name: string;
  ready: boolean;
}

export interface LobbyJoinPayload {
  name: string;
}

export interface LobbyListPayload {
  players: LobbyPlayer[];
}

export interface LobbyReadyPayload {
  ready: boolean;
}

export interface LobbyStartPayload {
  roomId: string;
  players: LobbyPlayer[];
}

// --- Game messages ---

export interface FrameInputPayload {
  tick: number;
  direction: Direction;
}

export interface FrameSyncPayload {
  tick: number;
  players: GameStatePlayer[];
  arena: ArenaState;
}

export interface SnapshotPayload {
  tick: number;
  players: GameStatePlayer[];
  arena: ArenaState;
  serverTime: number;
}

export interface PlayerCrashPayload {
  player: string;
  tick: number;
}

export interface GameOverPayload {
  winner: string;
  tick: number;
  rankings: RankingEntry[];
}

export interface RankingEntry {
  playerId: string;
  rank: number;
  score: number;
}

// --- Core types ---

export enum Direction {
  NONE = 0,
  CLOCKWISE = 1,
  COUNTERCLOCKWISE = -1,
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface GameStatePlayer {
  id: string;
  name: string;
  color: string;
  position: Vec2;
  direction: Direction;
  alive: boolean;
  trail: Vec2[];
  speed: number;
}

export interface ArenaState {
  width: number;
  height: number;
  gridSize: number;
}

// --- Utility ---

export function serializeMessage(msg: NetworkMessage): string {
  return JSON.stringify(msg);
}

export function deserializeMessage(json: string): NetworkMessage {
  return JSON.parse(json);
}
