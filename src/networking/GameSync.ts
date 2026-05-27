import {
  WebSocketClient,
  Direction,
  Vec2,
  GameStatePlayer,
  SnapshotPayload,
  FrameSyncPayload,
} from './WebSocketClient';

/**
 * GameSync — manages client-side game state synchronization over WebSocket.
 * Buffers server snapshots and interpolates between them for smooth rendering.
 */

const SNAPSHOT_BACKLOG = 8;
const INTERPOLATION_FACTOR = 0.5;

interface BufferedSnapshot {
  tick: number;
  data: SnapshotPayload;
  timestamp: number;
}

interface InputQueue {
  direction: Direction;
  tick: number;
}

export class GameSync {
  private client: WebSocketClient;
  private snapshots: BufferedSnapshot[] = [];
  private interpolatedPosition: Vec2 = { x: 0, y: 0 };
  private inputQueue: InputQueue[] = [];
  private serverTick: number = 0;
  private lastSnapshotTick: number = 0;

  private onPositionUpdate?: (position: Vec2, direction: Direction) => void;
  private onPlayerUpdate?: (players: GameStatePlayer[]) => void;
  private onGameEnd?: (winner: string, rankings: { playerId: string; rank: number; score: number }[]) => void;

  constructor(client: WebSocketClient) {
    this.client = client;
    this.bindEvents();
  }

  setPositionCallback(fn: (position: Vec2, direction: Direction) => void): void {
    this.onPositionUpdate = fn;
  }

  setPlayerUpdateCallback(fn: (players: GameStatePlayer[]) => void): void {
    this.onPlayerUpdate = fn;
  }

  setGameEndCallback(fn: (winner: string, rankings: { playerId: string; rank: number; score: number }[]) => void): void {
    this.onGameEnd = fn;
  }

  private bindEvents(): void {
    this.client.on('snapshot', (payload: SnapshotPayload) => {
      this.snapshots.push({
        tick: payload.tick,
        data: payload,
        timestamp: Date.now(),
      });

      // Keep backlog manageable
      if (this.snapshots.length > SNAPSHOT_BACKLOG) {
        this.snapshots = this.snapshots.slice(-SNAPSHOT_BACKLOG);
      }

      this.serverTick = payload.tick;
      this.lastSnapshotTick = payload.tick;

      this.interpolateAndEmit();
    });

    this.client.on('frame_sync', (payload: FrameSyncPayload) => {
      this.serverTick = payload.tick;
      this.onPlayerUpdate?.(payload.players);
    });

    this.client.on('player_crash', (payload) => {
      // Client-side crash notification
      console.warn(`Player ${payload.player} crashed at tick ${payload.tick}`);
    });

    this.client.on('game_over', (payload: GameOverPayload) => {
      this.onGameEnd?.(payload.winner, payload.rankings);
    });
  }

  sendInput(direction: Direction): void {
    const input: InputQueue = { direction, tick: this.serverTick };
    this.inputQueue.push(input);
    this.client.sendFrameInput(direction);
  }

  private interpolateAndEmit(): void {
    if (this.snapshots.length < 2) return;

    const latest = this.snapshots[this.snapshots.length - 1];
    const prev = this.snapshots[this.snapshots.length - 2];

    // Get current player's latest position from snapshot
    const currentPlayer = latest.data.players.find(
      (p) => p.alive
    );

    if (currentPlayer) {
      this.interpolatedPosition = { ...currentPlayer.position };
      this.onPositionUpdate?.(
        this.interpolatedPosition,
        currentPlayer.direction
      );
    }

    // Emit full player state
    this.onPlayerUpdate?.(latest.data.players);
  }

  getSnapshotCount(): number {
    return this.snapshots.length;
  }

  getServerTick(): number {
    return this.serverTick;
  }

  getQueueDepth(): number {
    return this.inputQueue.length;
  }

  getLatency(): number {
    if (this.snapshots.length < 2) return 0;
    const now = Date.now();
    const oldest = this.snapshots[0];
    const latest = this.snapshots[this.snapshots.length - 1];
        return now - latest.timestamp;
  }
}
