import { GameState, LightcycleState, PlayerInput, PlayerAction } from './types';
import type { Position } from '../physics/types';

const INITIAL_STATE = {
  phase: 'waiting' as const,
  players: [] as LightcycleState[],
  winnerId: undefined as string | undefined,
  startTime: undefined as number | undefined,
  elapsed: 0,
  maxRacers: 4,
};

export function createGameState(players: LightcycleState[]): GameState {
  return {
    ...INITIAL_STATE,
    players,
    maxRacers: players.length,
  };
}

export function startRace(state: GameState, timestamp?: number): GameState {
  return {
    ...state,
    phase: 'racing',
    startTime: timestamp ?? Date.now(),
  };
}

export function advanceTime(state: GameState, deltaMs: number): GameState {
  return {
    ...state,
    elapsed: state.elapsed + deltaMs,
  };
};

export function advancePlayer(
  state: GameState,
  playerId: string,
  position: Position,
  trail: Position[]
): GameState {
  return {
    ...state,
    players: state.players.map((player) =>
      player.id === playerId
        ? { ...player, position, trail: [...trail], alive: true }
        : player
    ),
  };
}

export function killPlayer(state: GameState, playerId: string): GameState {
  const idx = state.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return state;

  const players = [...state.players];
  players[idx] = { ...players[idx], alive: false };

  const aliveCount = players.filter((p) => p.alive).length;
  let winnerId = state.winnerId;

  if (aliveCount <= 1 && winnerId === undefined) {
    const survivor = players.find((p) => p.alive);
    if (survivor) winnerId = survivor.id;
  }

  return {
    ...state,
    players,
    winnerId,
    phase: winnerId !== undefined ? 'finished' : state.phase,
  };
}

export function resetGameState(state: GameState): GameState {
  return {
    ...INITIAL_STATE,
    players: state.players.map((p) => ({
      ...p,
      alive: true,
      trail: [],
    })),
  };
}

export function applyActions(
  state: GameState,
  actions: PlayerAction[]
): GameState {
  return actions.reduce(
    (s, action) => {
      switch (action.type) {
        case 'TURN':
          return s;
        case 'RESPAWN':
          return s;
        case 'RESET':
          return resetGameState(s);
        default:
          return s;
      }
    },
    state
  );
}

export function isRaceActive(state: GameState): boolean {
  return state.phase === 'racing';
}

export function getAlivePlayers(state: GameState): LightcycleState[] {
  return state.players.filter((p) => p.alive);
}
