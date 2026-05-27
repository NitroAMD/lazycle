import { describe, it, expect } from 'vitest';
import {
  createGameState,
  startRace,
  advanceTime,
  advancePlayer,
  killPlayer,
  resetGameState,
  isRaceActive,
  getAlivePlayers,
} from '../../src/gamestate/index';
import type { LightcycleState, Position } from '../../src/gamestate/types';

const createTestPlayer = (id: string, color: string): LightcycleState => ({
  id,
  color,
  position: { x: 0, y: 0, z: 0 },
  trail: [],
  alive: true,
  speed: 10,
  turnAngle: 0,
});

describe('createGameState', () => {
  it('creates state with players', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    expect(state.phase).toBe('waiting');
    expect(state.players).toHaveLength(1);
    expect(state.maxRacers).toBe(1);
  });
});

describe('startRace', () => {
  it('changes phase to racing', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const racing = startRace(state);
    expect(racing.phase).toBe('racing');
  });

  it('records start time', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const racing = startRace(state, 1000);
    expect(racing.startTime).toBe(1000);
  });
});

describe('advanceTime', () => {
  it('increments elapsed time', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const advanced = advanceTime(state, 1000);
    expect(advanced.elapsed).toBe(1000);
  });
});

describe('advancePlayer', () => {
  it('updates player position and trail', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const newPos: Position = { x: 10, y: 0, z: 5 };
    const newTrail: Position[] = [
      { x: 0, y: 0, z: 0 },
      newPos,
    ];
    const updated = advancePlayer(state, 'p1', newPos, newTrail);
    expect(updated.players[0].position).toEqual(newPos);
    expect(updated.players[0].trail).toHaveLength(2);
  });
});

describe('killPlayer', () => {
  it('sets player alive to false', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const player2 = createTestPlayer('p2', '#FF0000');
    const state = createGameState([player1, player2]);
    const killed = killPlayer(state, 'p1');
    expect(killed.players[0].alive).toBe(false);
    expect(killed.players[1].alive).toBe(true);
  });

  it('declares winner when only one player remains', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const player2 = createTestPlayer('p2', '#FF0000');
    const state = createGameState([player1, player2]);
    const killed = killPlayer(state, 'p2');
    expect(killed.winnerId).toBe('p1');
    expect(killed.phase).toBe('finished');
  });

  it('does nothing for unknown player id', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const result = killPlayer(state, 'unknown');
    expect(result.players[0].alive).toBe(true);
    expect(result.winnerId).toBeUndefined();
  });
});

describe('resetGameState', () => {
  it('resets all players to alive with empty trails', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    const killed = killPlayer(state, 'p1');
    const reset = resetGameState(killed);
    expect(reset.phase).toBe('waiting');
    expect(reset.players[0].alive).toBe(true);
    expect(reset.players[0].trail).toHaveLength(0);
  });
});

describe('isRaceActive', () => {
  it('returns true during racing', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = startRace(createGameState([player1]));
    expect(isRaceActive(state)).toBe(true);
  });

  it('returns false during waiting', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const state = createGameState([player1]);
    expect(isRaceActive(state)).toBe(false);
  });
});

describe('getAlivePlayers', () => {
  it('filters alive players', () => {
    const player1 = createTestPlayer('p1', '#00EEFF');
    const player2 = createTestPlayer('p2', '#FF0000');
    const state = createGameState([player1, player2]);
    const killed = killPlayer(state, 'p2');
    const alive = getAlivePlayers(killed);
    expect(alive).toHaveLength(1);
    expect(alive[0].id).toBe('p1');
  });
});
