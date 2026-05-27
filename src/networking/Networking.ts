import { WebSocketClient } from './WebSocketClient';
import { GameSync } from './GameSync';
import { Direction, NetworkMessage } from './Protocol';

/**
 * Networking — top-level entry point for all multiplayer networking.
 * Manages WebSocketClient and GameSync instances.
 */

export interface NetworkingCallbacks {
  onLobbyList?: (players: { id: string; name: string; ready: boolean }[]) => void;
  onLobbyStart?: (roomId: string, players: { id: string; name: string; ready: boolean }[]) => void;
  onPlayerUpdate?: (players: {
    id: string;
    name: string;
    color: string;
    position: { x: number; y: number };
    direction: number;
    alive: boolean;
    trail: { x: number; y: number }[];
    speed: number;
  }[]) => void;
  onPositionUpdate?: (position: { x: number; y: number }, direction: number) => void;
  onGameEnd?: (winner: string, rankings: { playerId: string; rank: number; score: number }[]) => void;
  onMessage?: (msg: NetworkMessage) => void;
}

export class Networking {
  private client: WebSocketClient;
  private sync: GameSync;
  private callbacks: NetworkingCallbacks;

  constructor(serverUrl: string, callbacks: NetworkingCallbacks) {
    this.callbacks = callbacks;
    this.client = new WebSocketClient(serverUrl);
    this.sync = new GameSync(this.client);

    // Wire up sync callbacks
    this.sync.setPositionCallback((pos, dir) => {
      callbacks.onPositionUpdate?.(pos, dir);
    });

    this.sync.setPlayerUpdateCallback((players) => {
      callbacks.onPlayerUpdate?.(players);
    });

    this.sync.setGameEndCallback((winner, rankings) => {
      callbacks.onGameEnd?.(winner, rankings);
    });

    this.client.on('lobby_list', (payload) => {
      callbacks.onLobbyList?.(
        payload.players.map((p) => ({
          id: p.id,
          name: p.name,
          ready: p.ready,
        }))
      );
    });

    this.client.on('lobby_start', (payload) => {
      callbacks.onLobbyStart?.(payload.roomId, payload.players);
    });
  }

  connect(onMessage?: (msg: NetworkMessage) => void): void {
    this.client.connect(onMessage);
  }

  disconnect(): void {
    this.client.disconnect();
  }

  isConnected(): boolean {
    return this.client.isConnected;
  }

  // --- Lobby ---

  joinLobby(name: string): void {
    this.client.joinLobby(name);
  }

  leaveLobby(): void {
    this.client.leaveLobby();
  }

  setReady(ready: boolean): void {
    this.client.setReady(ready);
  }

  // --- Gameplay ---

  sendInput(direction: Direction): void {
    this.sync.sendInput(direction);
  }

  sendHeartbeat(): void {
    this.client.sendHeartbeat();
  }

  getServerTick(): number {
    return this.sync.getServerTick();
  }

  getLatency(): number {
    return this.sync.getLatency();
  }

  getQueueDepth(): number {
    return this.sync.getQueueDepth();
  }
}
