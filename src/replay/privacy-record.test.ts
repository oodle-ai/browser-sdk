// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { record } from 'rrweb';
import { BLOCK_SELECTOR, MASK_TEXT_SELECTOR } from '../core/privacy';
import { applyPrivacy, STRICT_RECORD_OPTIONS } from './apply-privacy';

let stop: (() => void) | undefined;

afterEach(() => {
  stop?.();
  stop = undefined;
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

const tick = () => new Promise((r) => setTimeout(r, 50));

/** Records the page under 'mask-strict', as the recorder does. */
function start(): unknown[] {
  const events: unknown[] = [];
  stop = record({
    emit: (e) => {
      applyPrivacy(e, (id) => record.mirror.getNode(id), true);
      events.push(e);
    },
    ...STRICT_RECORD_OPTIONS,
    slimDOMOptions: 'all',
  });
  return events;
}

describe("replay under 'mask-strict'", () => {
  it('keeps no page text, in the snapshot or in later changes', async () => {
    document.head.innerHTML = '<title>secret-title</title>';
    document.body.innerHTML =
      'secret-bare<div><p id="p">secret-nested</p></div>' +
      '<select><option>secret-option</option></select>' +
      '<div id="empty"></div>';
    const events = start();

    document.getElementById('p')!.firstChild!.textContent = 'secret-edited';
    document.getElementById('empty')!.textContent = 'secret-late';
    const added = document.createElement('section');
    added.innerHTML = '<b>secret-added</b>';
    document.body.appendChild(added);
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
    expect(JSON.stringify(events)).toContain('xxxxxxxxxxxxx');
  });

  it('keeps no text of a shadow root', async () => {
    const host = document.createElement('div');
    host.attachShadow({ mode: 'open' }).innerHTML =
      '<span>secret-shadow</span>';
    document.body.appendChild(host);
    const events = start();
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
  });

  it('keeps no text that is directly in a shadow root', async () => {
    const shadowHost = (html: string) => {
      const host = document.createElement('div');
      host.attachShadow({ mode: 'open' }).innerHTML = html;
      document.body.appendChild(host);
      return host.shadowRoot!;
    };
    shadowHost('secret-first');
    const later = shadowHost('<i>x</i>');
    const events = start();
    await tick();
    later.appendChild(document.createTextNode('secret-added'));
    shadowHost('secret-new-host');
    await tick();
    later.lastChild!.textContent = 'secret-edited';
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
  });

  it('keeps a style sheet that the page adds', async () => {
    const events = start();
    const style = document.createElement('style');
    style.textContent = 'p { color: blue }';
    document.body.appendChild(style);
    await tick();

    expect(JSON.stringify(events)).toContain('color: blue');
  });

  it('keeps white space, so that the page layout does not change', () => {
    document.body.innerHTML = '<div>\n  <span>a</span>\n</div>';
    const events = start();

    expect(JSON.stringify(events)).toContain('"textContent":"\\n  "');
  });
});

describe('Datadog privacy markers at the other levels', () => {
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

describe("markers under 'mask-strict'", () => {
  const recorded = async (html: string) => {
    document.body.innerHTML = html;
    const events = start();
    await tick();
    return JSON.stringify(events);
  };

  it('keeps text, values and private attributes out', async () => {
    const out = await recorded(
      '<a href="/secret-link" title="secret-title" data-user="secret-data">t</a>' +
        '<img src="/secret-image.png" alt="secret-alt">' +
        '<input value="secret-input" placeholder="secret-placeholder">' +
        '<input type="hidden" value="secret-hidden">' +
        '<textarea>secret-textarea</textarea>' +
        '<select><option value="secret-value">secret-option</option></select>',
    );
    expect(out).not.toContain('secret');
  });

  it.each(['data-dd-privacy="allow"', 'class="oodle-privacy-allow"'])(
    'shows an element with %s, but not its secrets',
    async (marker) => {
      const out = await recorded(
        `<div ${marker}><p>public-text</p><input value="public-value">` +
          '<input type="password" value="secret-1">' +
          '<input type="email" value="secret-2">' +
          '<input autocomplete="cc-number" value="secret-3"></div><p>secret</p>',
      );
      expect(out).toContain('public-text');
      expect(out).toContain('public-value');
      expect(out).not.toContain('secret');
    },
  );

  it("masks only field values in a 'mask-user-input' element", async () => {
    const out = await recorded(
      '<div data-dd-privacy="mask-user-input" title="public-title">' +
        '<input value="secret">public-text</div>',
    );
    expect(out).not.toContain('secret');
    expect(out).toContain('public-text');
    expect(out).toContain('public-title');
  });

  it('keeps typed text and changed attributes out', async () => {
    document.body.innerHTML = '<input id="i"><a id="a">t</a>';
    const events = start();
    const input = document.getElementById('i') as HTMLInputElement;
    input.value = 'secret-typed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('a')!.setAttribute('href', '/secret-href');
    document.getElementById('a')!.setAttribute('data-id', 'secret-id');
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
  });

  it('keeps the test and action names of a masked element', async () => {
    const out = await recorded('<b data-testid="row" data-dd-action-name="Open">t</b>');
    expect(out).toContain('"data-testid":"row"');
    expect(out).toContain('"data-dd-action-name":"Open"');
  });
});

describe('Datadog markers at the other levels, on all that they cover', () => {
  // The options of the recorder under 'allow', which masks the least.
  const startAllow = () => {
    const events: unknown[] = [];
    stop = record({
      emit: (e) => {
        applyPrivacy(e, (id) => record.mirror.getNode(id), false);
        events.push(e);
      },
      maskAllInputs: false,
      blockSelector: BLOCK_SELECTOR,
      maskTextSelector: MASK_TEXT_SELECTOR,
      slimDOMOptions: 'all',
    });
    return events;
  };
  const fields = (v: string) =>
    `<a href="/${v}-href" title="${v}-title" data-user="${v}-data">a</a>` +
    `<img src="/${v}.png" alt="${v}-alt">` +
    `<input value="${v}-input"><input type="hidden" value="${v}-hidden">` +
    `<textarea>${v}-area</textarea>`;

  it.each(['data-dd-privacy="mask"', 'class="dd-privacy-mask"'])(
    'masks attributes and values under %s',
    async (marker) => {
      document.body.innerHTML = `<div ${marker}>${fields('secret')}</div>`;
      const events = startAllow();
      await tick();

      expect(JSON.stringify(events)).not.toContain('secret');
    },
  );

  it('masks only values under mask-user-input', async () => {
    document.body.innerHTML =
      '<div data-dd-privacy="mask-user-input" title="public-title">' +
      '<input value="secret-1"><input type="hidden" value="secret-2">' +
      '<textarea>secret-3</textarea>public-text</div>';
    const events = startAllow();
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
    expect(JSON.stringify(events)).toContain('public-title');
    expect(JSON.stringify(events)).toContain('public-text');
  });

  it('masks what changes later under a marker', async () => {
    document.body.innerHTML =
      '<div id="d" data-dd-privacy="mask"><input id="i"><a id="a">t</a></div>';
    const events = startAllow();
    const input = document.getElementById('i') as HTMLInputElement;
    input.value = 'secret-typed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('a')!.setAttribute('href', '/secret-href');
    const added = document.createElement('div');
    added.innerHTML = fields('secret');
    document.getElementById('d')!.appendChild(added);
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
  });

  it('lets no marker inside show what an outer marker masks', async () => {
    document.body.innerHTML =
      '<div data-dd-privacy="mask">' +
      '<div data-dd-privacy="allow"><input value="secret-1"></div>' +
      '<div data-dd-privacy="mask-user-input" title="secret-2">t</div></div>';
    const events = startAllow();
    await tick();

    expect(JSON.stringify(events)).not.toContain('secret');
  });

  it('changes nothing that has no Datadog marker', async () => {
    document.body.innerHTML =
      fields('public') +
      `<div data-oodle-privacy="mask">${fields('kept')}</div>` +
      '<div data-dd-privacy="allow"><input value="public-allow"></div>';
    const events = startAllow();
    await tick();
    const out = JSON.stringify(events);

    for (const v of ['public', 'kept']) {
      for (const f of ['href', 'title', 'data', 'alt', 'input', 'hidden']) {
        expect(out).toContain(`${v}-${f}`);
      }
    }
    expect(out).toContain('public-area');
    expect(out).toContain('public-allow');
  });
});
