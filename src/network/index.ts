import { NetworkMessage } from './types';

export interface NetworkClient {
  send(message: NetworkMessage): void;
  onMessage(handler: (msg: NetworkMessage) => void): void;
  disconnect(): void;
}

export interface NetworkState {
  playerId?: string;
  latency: number;
  messageCount: number;
  isConnected: boolean;
}

export const DEFAULT_NETWORK_STATE: NetworkState = {
  playerId: undefined,
  latency: 0,
  messageCount: 0,
  isConnected: false,
};

let _networkState: NetworkState = { ...DEFAULT_NETWORK_STATE };

export function getNetworkState(): NetworkState {
  return { ..._networkState };
}

export function createNetworkState(playerId?: string): NetworkState {
  _networkState = {
    playerId,
    latency: 0,
    messageCount: 0,
    isConnected: false,
  };
  return { ..._networkState };
}

export function updateLatency(state: NetworkState, newLatency: number): NetworkState {
  return {
    ...state,
    latency: newLatency,
  };
}

export function incrementMessageCount(state: NetworkState): NetworkState {
  return {
    ...state,
    messageCount: state.messageCount + 1,
  };
}

export function toggleConnection(state: NetworkState, connected: boolean): NetworkState {
  return {
    ...state,
    isConnected: connected,
  };
}

export function serializeMessage(message: NetworkMessage): string {
  return JSON.stringify({
    ...message,
    payload: message.payload,
  });
}

export function deserializeMessage(json: string): NetworkMessage {
  const parsed = JSON.parse(json);
  return {
    type: parsed.type,
    payload: parsed.payload,
    timestamp: parsed.timestamp,
    playerId: parsed.playerId,
  };
}

export function calculateLatency(clientTime: number, serverTime: number): number {
  return Math.abs(clientTime - serverTime);
}

export function clampLatency(latency: number, maxAllowed: number): number {
  return Math.min(latency, maxAllowed);
}
