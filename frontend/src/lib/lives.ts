//Bolts work as lives:
//- every wrong answer costs one bolt;
//- they carry over between exercises and levels;
//- one bolt refills every 2 minutes until MAX_LIVES, even with the page closed.
export const MAX_LIVES = 5;
export const REFILL_MS = 2 * 60 * 1000;

export type LivesState = {
  lives: number;
  //Time (ms) from which the next refill is counted.
  anchor: number;
};

export const fullLives = (now: number): LivesState => ({ lives: MAX_LIVES, anchor: now });

//Applies every refill that elapsed up to `now`.
export function refill(state: LivesState, now: number): LivesState {
  if (state.lives >= MAX_LIVES) return { lives: MAX_LIVES, anchor: now };
  const gained = Math.floor((now - state.anchor) / REFILL_MS);
  if (gained <= 0) return state;
  const lives = Math.min(MAX_LIVES, state.lives + gained);
  return { lives, anchor: lives >= MAX_LIVES ? now : state.anchor + gained * REFILL_MS };
}

//Removes one bolt; when the counter was full, the refill timer starts now.
export function loseLife(state: LivesState, now: number): LivesState {
  const current = refill(state, now);
  if (current.lives <= 0) return current;
  return {
    lives: current.lives - 1,
    anchor: current.lives >= MAX_LIVES ? now : current.anchor,
  };
}

//Milliseconds until the next bolt; 0 when full.
export function msToNextLife(state: LivesState, now: number): number {
  if (state.lives >= MAX_LIVES) return 0;
  return Math.max(0, REFILL_MS - (now - state.anchor));
}
