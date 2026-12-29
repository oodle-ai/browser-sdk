import { describe, expect, it, vi } from 'vitest';

const recordConsole = vi.fn();

vi.mock('./events/faro', () => ({ recordConsole }));

describe('OodleRum.log', () => {
  it('records nothing before init', async () => {
    const { OodleRum } = await import('./index');
    OodleRum.log('info', 'early');
    expect(recordConsole).not.toHaveBeenCalled();
  });
});
