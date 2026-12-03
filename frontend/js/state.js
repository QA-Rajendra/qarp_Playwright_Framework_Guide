/**
 * Creates a centralized UI state store for the walkthrough player.
 */
export function createState() {
  return {
    steps: [],
    stepIndex: 0,
    sceneIndex: 0,
    playing: false,
    token: 0,
  };
}

/**
 * Increments and returns the playback cancellation token.
 * @param {object} state
 * @returns {number}
 */
export function bumpToken(state) {
  state.token += 1;
  return state.token;
}
