import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { HighlightStyle, bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { javascript } from '@codemirror/lang-javascript';
import { tags } from '@lezer/highlight';

const palette = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: 'var(--pg-key)' },
  { tag: [tags.string, tags.attributeValue], color: 'var(--pg-string)' },
  { tag: [tags.tagName, tags.typeName, tags.className, tags.function(tags.variableName)], color: 'var(--pg-type)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--pg-number)' },
  { tag: tags.comment, color: 'var(--limi-fg-muted)', fontStyle: 'italic' },
]);

export function mount(parent: HTMLElement, label: string, code: string, onEdit: (text: string) => void) {
  const view = new EditorView({
    parent,
    doc: code,
    extensions: [
      lineNumbers(), EditorView.lineWrapping, highlightActiveLine(), highlightActiveLineGutter(), drawSelection(), history(),
      bracketMatching(), indentOnInput(), javascript({ jsx: true, typescript: true }),
      syntaxHighlighting(palette), keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorState.tabSize.of(2),
      EditorView.contentAttributes.of({ 'aria-label': label, tabindex: '0', spellcheck: 'false', autocapitalize: 'off' }),
      EditorView.updateListener.of(update => {
        if (update.docChanged) onEdit(update.state.doc.toString());
      }),
    ],
  });
  return {
    destroy: () => view.destroy(),
    reset: (text: string) => {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, selection: { anchor: 0 }, scrollIntoView: true });
    },
    select: () => {
      view.focus();
      view.dispatch({ selection: { anchor: 0, head: view.state.doc.length } });
    },
  };
}
