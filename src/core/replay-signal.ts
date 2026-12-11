/**
 * Tells the replay recorder that a problem happened on the page: an
 * error, or a click that frustrated the user.
 *
 * The recorder sends replay in long segments, so a page that crashes
 * after a problem can lose the moments before it. When it hears this
 * signal, the recorder sends its open segment soon instead.
 *
 * The event code raises the signal and the recorder listens. Neither
 * module imports the other, so the event code does not load the
 * recorder.
 */

let listener: (() => void) | null = null;

/** Sets the one listener. `null` removes it. */
export function onReplayProblem(fn: (() => void) | null) {
  listener = fn;
}

/** Tells the listener, if there is one, that a problem happened. */
export function signalReplayProblem() {
  if (!listener) return;
  try {
    listener();
  } catch {
    // The replay must never cost the event that raised the signal.
  }
}
