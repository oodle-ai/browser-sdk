/**
 * Marks the SDK's console wrappers, so SDK warnings can go to
 * the console method the wrapper replaced. They are shown to
 * the developer but not recorded as the app's console events.
 */
export const ORIGINAL = '__oodleOriginal';

function printUnrecorded(
  method: 'warn' | 'debug',
  args: unknown[],
): void {
  try {
    const current = console[method] as typeof console.warn & {
      [ORIGINAL]?: typeof console.warn;
    };
    (current[ORIGINAL] ?? current).apply(console, args);
  } catch {
    // No console to print to.
  }
}

export function sdkWarn(message: string): void {
  printUnrecorded('warn', ['[@oodle-ai/rum] ' + message]);
}

export function sdkDebug(message: string, ...args: unknown[]): void {
  printUnrecorded('debug', ['[@oodle-ai/rum] ' + message, ...args]);
}
