/**
 * What a part of the page may show. The levels, the markers and their
 * precedence follow the Datadog browser SDK, so that a page which
 * moves from Datadog, or runs both SDKs, keeps the same privacy.
 */

export type DefaultPrivacyLevel = 'mask' | 'mask-user-input' | 'allow';
export type PrivacyLevel = DefaultPrivacyLevel | 'hidden';

// The order is the precedence on one element: the strictest first.
const LEVELS: readonly PrivacyLevel[] = [
  'hidden',
  'mask',
  'mask-user-input',
  'allow',
];

const EXTRA_CLASSES: Partial<Record<PrivacyLevel, string>> = {
  hidden: 'rr-block',
  mask: 'rr-mask',
};

function markersOf(level: PrivacyLevel): string[] {
  const markers = ['oodle', 'dd'].flatMap((v) => [
    `[data-${v}-privacy="${level}"]`,
    `.${v}-privacy-${level}`,
  ]);
  const extra = EXTRA_CLASSES[level];
  return extra ? [...markers, '.' + extra] : markers;
}

export const HIDDEN_SELECTOR = markersOf('hidden').join(',');

/**
 * The level that one element sets by itself. Takes the facts of the
 * element, so that it reads a live element and a recorded one alike.
 */
export function ownLevel(
  tagName: string,
  attr: (name: string) => string | null | undefined,
): PrivacyLevel | undefined {
  // Secrets stay masked, whatever the markers and the default say.
  if (tagName === 'INPUT') {
    const type = (attr('type') ?? '').toLowerCase();
    const autocomplete = attr('autocomplete') ?? '';
    if (
      type === 'password' ||
      type === 'email' ||
      type === 'tel' ||
      type === 'hidden' ||
      autocomplete.startsWith('cc-') ||
      autocomplete.endsWith('-password') ||
      // A password field that now shows its text.
      attr('data-rr-is-password') != null
    ) {
      return 'mask';
    }
  }
  const classes = (attr('class') ?? '').split(/\s+/);
  const oodle = attr('data-oodle-privacy');
  const dd = attr('data-dd-privacy');
  return LEVELS.find(
    (level) =>
      oodle === level ||
      dd === level ||
      classes.includes('oodle-privacy-' + level) ||
      classes.includes('dd-privacy-' + level) ||
      classes.includes(EXTRA_CLASSES[level] ?? ' '),
  );
}

/** The element around a node, also across shadow roots and frames. */
function outer(node: any): any {
  if (node.parentNode) return node.parentNode;
  if (node.host) return node.host;
  return node.defaultView?.frameElement ?? null;
}

/**
 * The level that the markers on a node and around it set, or
 * undefined when there are none. Nothing inside a hidden element can
 * lift the hiding.
 */
export function markedLevel(node: Node): PrivacyLevel | undefined {
  let found: PrivacyLevel | undefined;
  for (let n: any = node; n; n = outer(n)) {
    if (n.nodeType !== 1) continue;
    const level = ownLevel(n.tagName.toUpperCase(), (a) => n.getAttribute(a));
    if (level === 'hidden') return level;
    found ??= level;
  }
  return found;
}

/**
 * What the Datadog marker of one element adds to the masking of the
 * privacyLevels other than 'mask-strict'. It only adds: an `allow`
 * marker, or a weaker one inside a stronger one, shows nothing.
 */
export function withDatadogMark(
  outerLevel: PrivacyLevel,
  attr: (name: string) => string | null | undefined,
): PrivacyLevel {
  const classes = (attr('class') ?? '').split(/\s+/);
  const marked = (level: PrivacyLevel) =>
    attr('data-dd-privacy') === level ||
    classes.includes('dd-privacy-' + level);
  if (outerLevel === 'mask' || marked('mask')) return 'mask';
  return marked('mask-user-input') ? 'mask-user-input' : outerLevel;
}

/** The same for a live node and all the elements around it. */
export function datadogLevel(node: Node): PrivacyLevel {
  let found: PrivacyLevel = 'allow';
  for (let n: any = node; n; n = outer(n)) {
    if (n.nodeType !== 1) continue;
    found = withDatadogMark(found, (a) => n.getAttribute(a));
  }
  return found;
}
