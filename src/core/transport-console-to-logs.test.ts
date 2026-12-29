import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The receiver copies console lines to Logs only when the envelope
 * header asks for it.
 */

let consoleToLogs: boolean | undefined;

vi.mock('./config', () => ({
  getConfig: () => ({
    instanceId: 'inst',
    apiKey: 'key',
    endpoint: 'https://localhost',
    flushIntervalMs: 5000,
    consoleToLogs,
  }),
}));

vi.mock('./tags', () => ({ getTags: () => ({}) }));

vi.mock('./telemetry', () => ({
  incrTelemetry: () => {},
}));

vi.mock('./worker', () => ({
  compressString: async () => null,
  compressSyncString: () => null,
}));

let bodies: string[] = [];

async function envelopeHeader(): Promise<Record<string, unknown>> {
  const transport = await import('./transport');
  transport.enqueue('events', { kind: 'console' });
  transport.flushAll();
  await vi.waitFor(() => expect(bodies.length).toBeGreaterThan(0));
  return JSON.parse(bodies[0]!.split('\n')[0]!);
}

describe('console_to_logs', () => {
  beforeEach(() => {
    vi.resetModules();
    bodies = [];
    (globalThis as any).fetch = vi.fn(
      async (_url: string, init: { body: string }) => {
        bodies.push(init.body);
        return { ok: true, status: 200, headers: { get: () => null } };
      },
    );
  });

  it('is in the header when the app asks for it', async () => {
    consoleToLogs = true;
    expect((await envelopeHeader()).console_to_logs).toBe(true);
  });

  it('is left out by default', async () => {
    consoleToLogs = undefined;
    expect(await envelopeHeader()).not.toHaveProperty('console_to_logs');
  });
});
