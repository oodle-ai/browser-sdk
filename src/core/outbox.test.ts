import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { OutboxRecord, OutboxStore } from './outbox';

const ENDPOINT = 'https://collector.example';
const INSTANCE = 'inst';

let outbox: typeof import('./outbox');
let records: Map<string, OutboxRecord>;

function memoryStore(): OutboxStore {
  return {
    put: async (r) => {
      records.set(r.key, { ...r });
    },
    delete: async (k) => {
      records.delete(k);
    },
    getAll: async () => [...records.values()].map((r) => ({ ...r })),
  };
}

function record(over: Partial<OutboxRecord> = {}): OutboxRecord {
  return {
    key: 'k1',
    envelope: 'body-1',
    endpoint: ENDPOINT,
    instanceId: INSTANCE,
    createdAt: Date.now() - 10 * 60_000,
    pageId: 'closed-page',
    attempts: 0,
    ...over,
  };
}

describe('replay outbox', () => {
  beforeEach(async () => {
    vi.resetModules();
    records = new Map();
    sessionStorage.clear();
    outbox = await import('./outbox');
    outbox._setOutboxStore(memoryStore());
  });

  it('sends a segment that a closed page left and deletes it once accepted', async () => {
    records.set('k1', record());
    const send = vi.fn(async () => 'sent' as const);

    const n = await outbox.resendOutbox(ENDPOINT, INSTANCE, send);

    expect(send).toHaveBeenCalledWith('body-1');
    expect(n).toBe(1);
    expect(records.size).toBe(0);
  });

  it('keeps a segment the server could not take now, and counts the try', async () => {
    records.set('k1', record());

    await outbox.resendOutbox(ENDPOINT, INSTANCE, async () => 'failed');

    expect(records.get('k1')?.attempts).toBe(1);
  });

  it('deletes a segment the server refuses for good', async () => {
    records.set('k1', record());

    await outbox.resendOutbox(ENDPOINT, INSTANCE, async () => 'refused');

    expect(records.size).toBe(0);
  });

  it('leaves the segments of this page to this page', async () => {
    records.set('k1', record({ pageId: outbox.outboxPageId() }));
    const send = vi.fn(async () => 'sent' as const);

    await outbox.resendOutbox(ENDPOINT, INSTANCE, send);

    expect(send).not.toHaveBeenCalled();
    expect(records.size).toBe(1);
  });

  it('leaves a young segment, whose page may still be sending it', async () => {
    records.set('k1', record({ createdAt: Date.now() - 1_000 }));
    const send = vi.fn(async () => 'sent' as const);

    await outbox.resendOutbox(ENDPOINT, INSTANCE, send);

    expect(send).not.toHaveBeenCalled();
  });

  it('drops segments that are too old, tried too often, or for another place', async () => {
    records.set(
      'old',
      record({
        key: 'old',
        createdAt: Date.now() - outbox.OUTBOX_TTL_MS - 1,
      }),
    );
    records.set(
      'tried',
      record({ key: 'tried', attempts: outbox.OUTBOX_MAX_ATTEMPTS }),
    );
    records.set(
      'elsewhere',
      record({ key: 'elsewhere', endpoint: 'https://other.example' }),
    );
    records.set(
      'other-instance',
      record({ key: 'other-instance', instanceId: 'other' }),
    );
    const send = vi.fn(async () => 'sent' as const);

    await outbox.resendOutbox(ENDPOINT, INSTANCE, send);

    expect(send).not.toHaveBeenCalled();
    expect(records.size).toBe(0);
  });

  it('drops the oldest segments when the outbox is over its size', async () => {
    const big = 'x'.repeat(outbox.OUTBOX_MAX_BYTES / 2 + 1);
    records.set(
      'older',
      record({ key: 'older', envelope: big, createdAt: Date.now() - 20 * 60_000 }),
    );
    records.set('newer', record({ key: 'newer', envelope: big }));
    const sent: string[] = [];

    await outbox.resendOutbox(ENDPOINT, INSTANCE, async (e) => {
      sent.push(e);
      return 'sent';
    });

    expect(sent).toHaveLength(1);
    expect(records.size).toBe(0);
  });

  it('sends a segment copied on exit once, even when IndexedDB kept it too', async () => {
    const r = record();
    records.set(r.key, r);
    sessionStorage.setItem('oodle-rum-outbox:' + r.key, JSON.stringify(r));
    const send = vi.fn(async () => 'sent' as const);

    await outbox.resendOutbox(ENDPOINT, INSTANCE, send);

    expect(send).toHaveBeenCalledTimes(1);
    expect(sessionStorage.length).toBe(0);
  });

  it('writes the exit copy before it returns, and removes it once accepted', () => {
    outbox.outboxSaveOnExit('k2', 'body-2', ENDPOINT, INSTANCE);
    expect(sessionStorage.getItem('oodle-rum-outbox:k2')).toContain('body-2');

    outbox.outboxRemove('k2');
    expect(sessionStorage.getItem('oodle-rum-outbox:k2')).toBeNull();
  });

  it('keeps a segment too big for sessionStorage out of it', () => {
    const big = 'x'.repeat(outbox.EXIT_COPY_MAX_CHARS + 1);
    outbox.outboxSaveOnExit('k3', big, ENDPOINT, INSTANCE);
    expect(sessionStorage.length).toBe(0);
  });

  it('keeps nothing when the outbox is off', async () => {
    outbox.setOutboxEnabled(false);
    outbox.outboxSave('k4', 'body-4', ENDPOINT, INSTANCE);
    outbox.outboxSaveOnExit('k5', 'body-5', ENDPOINT, INSTANCE);
    await Promise.resolve();
    expect(records.size).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
