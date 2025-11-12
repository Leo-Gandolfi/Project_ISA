import Quill, { Delta } from 'quill';
import Embed from 'quill/blots/embed';

const Inline = Quill.import('blots/inline') as any;

class FontStyleBlot extends Inline {
  static create(value: string) {
    const node = super.create();
    node.style.fontFamily = value;
    return node;
  }

  static formats(node: HTMLElement) {
    return node.style.fontFamily;
  }
}

export class SoftLineBreakBlot extends Embed {
  static override blotName = 'softbreak';
  static override tagName = 'br';
  static override className = 'softbreak';
}

export function shiftEnterHandler(this: any, range: { index: number }) {
  const currentLeaf = this.quill.getLeaf(range.index)[0];
  const nextLeaf = this.quill.getLeaf(range.index + 1)[0];
  this.quill.insertEmbed(range.index, 'softbreak', true, Quill.sources.USER);

  if (nextLeaf === null || currentLeaf.parent !== nextLeaf.parent) {
    this.quill.insertEmbed(range.index, 'softbreak', true, Quill.sources.USER);
  }
  this.quill.setSelection(range.index + 1, Quill.sources.SILENT);
}

export function brMatcher(node: any, delta: any) {
  let newDelta = new Delta();
  newDelta.insert({ softbreak: true });
  return newDelta;
}

(FontStyleBlot as any)['blotName'] = 'font';
(FontStyleBlot as any)['tagName'] = 'span';
Quill.register(FontStyleBlot);
Quill.register(SoftLineBreakBlot);

export const quillModules = {
  toolbar: {
    modules: {
      keyboard: {
        bindings: {
          'shift enter': {
            key: 13,
            shiftKey: true,
            handler: shiftEnterHandler,
          },
        },
      },
      clipboard: {
        matchers: [['BR', brMatcher]],
      },
    },
    container: [
      [{ size: [false, 'large', 'huge'] }],
      [{ font: ['Glober', 'uji', 'Verdana'] }],
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ align: [] }],
      [{ color: [] }],
    ],
    handlers: {},
  },
};

export const quillFormats = [
  'size',
  'font',
  'bold',
  'italic',
  'underline',
  'align',
  'color',
];