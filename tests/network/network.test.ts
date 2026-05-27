import { describe, it, expect } from 'vitest';
import {
  getNetworkState,
  createNetworkState,
  updateLatency,
  incrementMessageCount,
  toggleConnection,
  serializeMessage,
  deserializeMessage,
  calculateLatency,
  clampLatency,
} from '../../src/network/index';
import type { NetworkMessage } from '../../src/network/types';

describe('getNetworkState', () => {
  it('returns the current network state', () => {
    const state = getNetworkState();
    expect(state.isConnected).toBe(false);
  });
});

describe('createNetworkState', () => {
  it('creates state with no player', () => {
    const state = createNetworkState();
    expect(state.playerId).toBeUndefined();
    expect(state.isConnected).toBe(false);
    expect(state.latency).toBe(0);
  });

  it('creates state with player id', () => {
    const state = createNetworkState('player-1');
    expect(state.playerId).toBe('player-1');
  });
});

describe('updateLatency', () => {
  it('updates latency value', () => {
    const state = getNetworkState();
    const updated = updateLatency(state, 45);
    expect(updated.latency).toBe(45);
  });
});

describe('incrementMessageCount', () => {
  it('increments message count', () => {
    const state = getNetworkState();
    const updated = incrementMessageCount(state);
    expect(updated.messageCount).toBe(1);
  });

  it('accumulates across calls', () => {
    const state = getNetworkState();
    const updated1 = incrementMessageCount(state);
    const updated2 = incrementMessageCount(updated1);
    const updated3 = incrementMessageCount(updated2);
    expect(updated3.messageCount).toBe(3);
  });
});

describe('toggleConnection', () => {
  it('connects when true', () => {
    const state = getNetworkState();
    const connected = toggleConnection(state, true);
    expect(connected.isConnected).toBe(true);
  });

  it('disconnects when false', () => {
    const state = getNetworkState();
    const connected = toggleConnection(state, true);
    const disconnected = toggleConnection(connected, false);
    expect(disconnected.isConnected).toBe(false);
  });
});

describe('serializeMessage', () => {
  it('serializes a network message to JSON', () => {
    const msg: NetworkMessage = {
      type: 'STATE_UPDATE',
      payload: { players: [] },
      timestamp: 1000,
      playerId: 'player-1',
    };
    const json = serializeMessage(msg);
    expect(json).toContain('STATE_UPDATE');
    expect(json).toContain('player-1');
  });
});

describe('deserializeMessage', () => {
  it('deserializes a JSON string back to a message', () => {
    const json = serializeMessage({
      type: 'INPUT',
      payload: { turn: 'left' },
      timestamp: 2000,
      playerId: 'player-1',
    });
    const msg = deserializeMessage(json);
    expect(msg.type).toBe('INPUT');
    expect(msg.timestamp).toBe(2000);
    expect(msg.playerId).toBe('player-1');
  });
});

describe('calculateLatency', () => {
  it('returns zero when times match', () => {
    expect(calculateLatency(1000, 1000)).toBe(0);
  });

  it('returns absolute difference', () => {
    expect(calculateLatency(1000, 1050)).toBe(50);
    expect(calculateLatency(1050, 1000)).toBe(50);
  });
});

describe('clampLatency', () => {
  it('returns latency when below max', () => {
    expect(clampLatency(20, 100)).toBe(20);
  });

  it('caps latency at max', () => {
    expect(clampLatency(200, 100)).toBe(100);
  });
});
