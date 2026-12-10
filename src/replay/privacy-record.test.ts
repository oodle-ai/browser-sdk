// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { record } from 'rrweb';
import { BLOCK_SELECTOR, MASK_TEXT_SELECTOR } from '../core/privacy';

let stop: (() => void) | undefined;

afterEach(() => {
  stop?.();
  stop = undefined;
  document.body.innerHTML = '';
});

describe('Datadog privacy markers', () => {
  it.each([
    'data-dd-privacy="hidden"',
    'class="dd-privacy-hidden"',
    'data-dd-privacy="mask"',
    'class="dd-privacy-mask"',
  ])('keeps the text of an element with %s out', (marker) => {
    document.body.innerHTML = `<div ${marker}><i>secret</i></div><p>public</p>`;
    const events: unknown[] = [];
    stop = record({
      emit: (e) => events.push(e),
      blockSelector: BLOCK_SELECTOR,
      maskTextSelector: MASK_TEXT_SELECTOR,
    });

    expect(JSON.stringify(events)).not.toContain('secret');
    expect(JSON.stringify(events)).toContain('public');
  });
});
