import {
  NetworkMessage,
  MessageType,
  serializeMessage,
  deserializeMessage,
  LobbyPlayer,
  LobbyJoinPayload,
  LobbyListPayload,
  LobbyReadyPayload,
  LobbyStartPayload,
  FrameInputPayload,
  FrameSyncPayload,
  SnapshotPayload,
  PlayerCrashPayload,
  GameOverPayload,
  Direction,
  Vec2,
  ArenaState,
  GameStatePlayer,
} from './Protocol';

type EventMap = {
  lobby_list: LobbyListPayload;
  lobby_start: LobbyStartPayload;
  frame_sync: FrameSyncPayload;
  snapshot: SnapshotPayload;
  player_crash: PlayerCrashPayload;
  game_over: GameOverPayload;
  pong: { time: number };
  error: { code: number; message: string };
};

/**
 * WebSocketClient — manages one WebSocket connection to the game server.
 * Provides typed send/receive methods and handles reconnect with exponential backoff.
 */
export class WebSocketClient {
  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingReconnect = false;
  private reconnectDelay = 1000;
  private readonly MAX_RECONNECT_DELAY = 8000;
  private readonly RECONNECT_JITTER = 500;

  // Connection callbacks
  private onMessageCallback: ((msg: NetworkMessage) => void) | null = null;
  private eventCallbacks: Map<MessageType, (payload: unknown) => void> = new Map();

  // Connection state
  private _isConnected = false;
  private readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  get isConnected(): boolean {
    return this._isConnected;
  }

  connect(onMessage?: (msg: NetworkMessage) => void): void {
    if (this.socket) return;
    this.onMessageCallback = onMessage ?? null;
    this.socket = new WebSocket(this.url);
    this._isConnected = false;

    this.socket.onopen = () => {
      this._isConnected = true;
      this.reconnectDelay = 1000;
    };

    this.socket.onmessage = (event: MessageEvent) => {
      const msg = deserializeMessage(event.data as string);
      this.onMessageCallback?.(msg);

      // Dispatch to event listeners
      const handler = this.eventCallbacks.get(msg.type);
      if (handler) {
        handler(msg.payload);
      }
    };

    this.socket.onclose = () => {
      this._isConnected = false;
      this.socket = null;
      this.scheduleReconnect();
    };

    this.socket.onerror = () => {
      // onclose will trigger reconnect
    };
  }

  disconnect(): void {
    this.pendingReconnect = false;
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this._isConnected = false;
  }

  send(msg: NetworkMessage): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(serializeMessage(msg));
    }
  }

  on<T extends MessageType>(
    type: T,
    handler: (payload: EventMap[T]) => void
  ): void {
    this.eventCallbacks.set(type, handler as (payload: unknown) => void);
  }

  // --- Lobby ---

  joinLobby(name: string): void {
    this.send({ type: MessageType.LOBBY_JOIN, payload: { name } as LobbyJoinPayload });
  }

  leaveLobby(): void {
    this.send({ type: MessageType.LOBBY_LEAVE, payload: null });
  }

  setReady(ready: boolean): void {
    this.send({ type: MessageType.LOBBY_READY, payload: { ready } as LobbyReadyPayload });
  }

  // --- Gameplay ---

  sendFrameInput(direction: Direction): void {
    const msg: FrameInputPayload = {
      tick: 0, // server sets the tick
      direction,
    };
    this.send({ type: MessageType.FRAME_INPUT, payload: msg });
  }

  sendHeartbeat(): void {
    this.send({ type: MessageType.PING, payload: { time: Date.now() } });
  }

  // --- Reconnection ---

  private scheduleReconnect(): void {
    if (!this.pendingReconnect) return;
    this.reconnectTimer = setTimeout(() => {
      if (this.pendingReconnect) {
        this.connect();
        this.reconnectDelay = Math.min(
          this.reconnectDelay * 1.5 + Math.random() * this.RECONNECT_JITTER,
          this.MAX_RECONNECT_DELAY
        );
      }
    }, this.reconnectDelay);
  }

  triggerReconnect(): void {
    this.pendingReconnect = true;
    if (!this.reconnectTimer) {
      this.scheduleReconnect();
    }
  }

  resetConnection(): void {
    this.pendingReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.socket = null;
    this._isConnected = false;
    this.reconnectDelay = 1000;
  }
}
