/**
 * The masking that rrweb's own options cannot do: unmask one element,
 * mask an attribute, or see text that is directly in a shadow root. One
 * pass here masks each event before the SDK keeps it. The rules follow
 * the Datadog browser SDK.
 *
 * Under 'mask-strict' (`strict`) all is masked unless a marker shows it.
 * At the other levels only what a Datadog marker covers is masked.
 */
import {
  datadogLevel,
  HIDDEN_SELECTOR,
  markedLevel,
  ownLevel,
  type PrivacyLevel,
  withDatadogMark,
} from '../core/privacy-level';

/** The rrweb options that go with this pass under 'mask-strict'. */
export const STRICT_RECORD_OPTIONS = {
  // The pass masks. This is a second guard for passwords.
  maskInputOptions: { password: true },
  blockSelector: HIDDEN_SELECTOR,
};

const FULL_SNAPSHOT = 2;
const INCREMENTAL_SNAPSHOT = 3;
const MUTATION = 0;
const INPUT = 5;
const ELEMENT_NODE = 2;
const TEXT_NODE = 3;

const CENSORED = '***';
const BLANK_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';

const FORM_TAGS = new Set([
  'INPUT',
  'OUTPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'DATALIST',
  'OPTGROUP',
]);

// Names that tests and the app write to name elements, not user data.
const KEPT_ATTRIBUTES = new Set([
  'data-oodle-privacy',
  'data-dd-privacy',
  'data-oodle-action-name',
  'data-dd-action-name',
  'data-testid',
  'data-test',
  'data-qa',
  'data-cy',
  'data-test-id',
  'data-qa-id',
  'data-testing',
  'data-component',
  'data-element',
  'data-source-file',
  'data-rr-is-password',
]);

type GetNode = (id: number) => any;

const censorText = (text: string) => text.replace(/\S/g, 'x');

function masksForm(level: PrivacyLevel): boolean {
  return level !== 'allow';
}

/** Whether text with this level, inside this element, is masked. */
function masksText(level: PrivacyLevel, parentTag: string): boolean {
  if (level === 'mask-user-input') return FORM_TAGS.has(parentTag);
  return level !== 'allow';
}

function maskedText(text: string, level: PrivacyLevel, parentTag: string) {
  // A style sheet shapes the page and holds no user data.
  if (parentTag === 'STYLE' || !masksText(level, parentTag)) return text;
  // The length of an option often tells which one it is.
  if (parentTag === 'OPTION') return /\S/.test(text) ? CENSORED : text;
  return censorText(text);
}

/** A grey box of the size of the image, so the layout does not move. */
function blankImage(node: any): string {
  let width = node?.naturalWidth;
  let height = node?.naturalHeight;
  if (!width) {
    const box = node?.getBoundingClientRect?.();
    width = box?.width;
    height = box?.height;
  }
  if (!width && !height) return BLANK_IMAGE;
  return (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' " +
    `width='${width}' height='${height}' style='background-color:silver'%3E%3C/svg%3E`
  );
}

function maskAttributes(
  attributes: Record<string, any>,
  tag: string,
  level: PrivacyLevel,
  inputType: string,
  node: () => any,
) {
  if (masksForm(level) && FORM_TAGS.has(tag)) {
    if (level === 'mask' || level === 'mask-user-input') {
      // The value of a button is its label.
      const label = tag === 'INPUT' && /^(button|submit|reset)$/.test(inputType);
      if (attributes.value && !label) {
        if (tag === 'OPTION') delete attributes.value;
        else attributes.value = CENSORED;
      }
      delete attributes.checked;
      delete attributes.selected;
    }
  }
  if (level !== 'mask') return;
  for (const name of Object.keys(attributes)) {
    const value = attributes[name];
    if (!value || typeof value !== 'string' || KEPT_ATTRIBUTES.has(name)) continue;
    if (name === 'title' || name === 'alt' || name === 'placeholder') {
      attributes[name] = CENSORED;
    } else if (tag === 'IMG' && (name === 'src' || name === 'srcset')) {
      attributes[name] = blankImage(node());
    } else if (tag === 'SOURCE' && (name === 'src' || name === 'srcset')) {
      attributes[name] = BLANK_IMAGE;
    } else if (
      (tag === 'A' && name === 'href') ||
      (tag === 'IFRAME' && name === 'srcdoc') ||
      name.startsWith('data-')
    ) {
      attributes[name] = CENSORED;
    }
  }
}

/** Masks a recorded node and all that it holds. */
function maskTree(
  root: any,
  rootLevel: PrivacyLevel,
  rootParentTag: string,
  getNode: GetNode,
  strict: boolean,
) {
  // A loop, because a deep page must not overflow the stack.
  const pending = [{ node: root, level: rootLevel, parentTag: rootParentTag }];
  while (pending.length) {
    const { node, level: inherited, parentTag } = pending.pop()!;
    let level = inherited;
    let tag = parentTag;
    if (node.type === ELEMENT_NODE) {
      tag = String(node.tagName).toUpperCase();
      const attributes = node.attributes ?? {};
      const attr = (a: string) => attributes[a] as string;
      if (!strict) {
        level = withDatadogMark(level, attr);
      } else if (level !== 'hidden') {
        level = ownLevel(tag, attr) ?? level;
      }
      maskAttributes(
        attributes,
        tag,
        level,
        String(attributes.type ?? '').toLowerCase(),
        () => getNode(node.id),
      );
    } else if (node.type === TEXT_NODE && !node.isStyle) {
      node.textContent = maskedText(node.textContent, level, parentTag);
    }
    if (node.childNodes) {
      for (const child of node.childNodes) {
        pending.push({ node: child, level, parentTag: tag });
      }
    }
  }
}

const tagOf = (node: any): string =>
  String((node?.nodeType === 1 ? node : node?.host)?.tagName ?? '').toUpperCase();

export function applyPrivacy(
  event: any,
  getNode: GetNode,
  strict: boolean,
): void {
  const data = event.data;
  if (event.type === FULL_SNAPSHOT) {
    if (!data?.node) return;
    maskTree(data.node, strict ? 'mask' : 'allow', '', getNode, strict);
    return;
  }
  if (event.type !== INCREMENTAL_SNAPSHOT || !data) return;

  // A node that is gone has an unknown place, so mask it.
  const levelOf = (node: any): PrivacyLevel => {
    if (!node) return 'mask';
    return strict ? (markedLevel(node) ?? 'mask') : datadogLevel(node);
  };

  if (data.source === INPUT) {
    const node = getNode(data.id);
    if (masksForm(levelOf(node))) {
      if (data.text) data.text = CENSORED;
      data.isChecked = false;
    }
    return;
  }
  if (data.source !== MUTATION) return;

  for (const add of data.adds ?? []) {
    const parent = getNode(add.node.id)?.parentNode ?? getNode(add.parentId);
    maskTree(add.node, levelOf(parent), tagOf(parent), getNode, strict);
  }
  for (const change of data.texts ?? []) {
    const node = getNode(change.id);
    if (change.value) {
      change.value = maskedText(
        change.value,
        levelOf(node),
        tagOf(node?.parentNode),
      );
    }
  }
  for (const change of data.attributes ?? []) {
    const node = getNode(change.id);
    const tag = tagOf(node);
    maskAttributes(
      change.attributes,
      tag,
      levelOf(node),
      String(node?.getAttribute?.('type') ?? '').toLowerCase(),
      () => node,
    );
  }
}
