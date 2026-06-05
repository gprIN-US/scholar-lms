import { useEffect, useRef } from 'react';
import { Plate, PlateContent, usePlateEditor, ParagraphPlugin } from '@udecode/plate/react';
import { HeadingPlugin } from '@udecode/plate-heading/react';
import { BoldPlugin, ItalicPlugin, UnderlinePlugin, StrikethroughPlugin, CodePlugin } from '@udecode/plate-basic-marks/react';
import { BlockquotePlugin } from '@udecode/plate-block-quote/react';
import { toggleMark, toggleBlock } from '@udecode/plate-common';
import { Bold, Italic, Underline, Strikethrough, Code, Heading1, Heading2, Heading3, Quote } from 'lucide-react';

const DEFAULT_VALUE = [{ type: 'p', children: [{ text: '' }] }];
const PLUGINS = [
  ParagraphPlugin,
  HeadingPlugin,
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  StrikethroughPlugin,
  CodePlugin,
  BlockquotePlugin,
].filter(Boolean);

export default function PlateEditor({ value, onChange, readOnly = false, placeholder = 'Start writing...' }) {
  const editor = usePlateEditor({ plugins: PLUGINS, value: DEFAULT_VALUE, readOnly });
  const seeded = useRef(false);

  useEffect(() => {
    if (!seeded.current && value && Array.isArray(value) && value.length > 0) {
      seeded.current = true;
      try { editor.tf.setValue(value); } catch { try { editor.children = value; editor.onChange(); } catch {} }
    }
  }, [value, editor]);

  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)', background: 'white' }}>
      {!readOnly && <Toolbar editor={editor} />}
      <Plate editor={editor} onChange={({ value: v }) => onChange?.(v)} readOnly={readOnly}>
        <PlateContent
          className="plate-editor px-6 py-5 outline-none"
          placeholder={placeholder}
          style={{ minHeight: readOnly ? '120px' : '320px' }}
        />
      </Plate>
    </div>
  );
}

function Toolbar({ editor }) {
  const mark = (key) => { editor.tf.focus(); toggleMark(editor, { key }); };
  const block = (type) => { editor.tf.focus(); toggleBlock(editor, { type }); };
  const groups = [
    [
      { icon: <Heading1 size={15} />, title: 'H1', action: () => block('h1') },
      { icon: <Heading2 size={15} />, title: 'H2', action: () => block('h2') },
      { icon: <Heading3 size={15} />, title: 'H3', action: () => block('h3') },
    ],
    [
      { icon: <Bold size={15} />, title: 'Bold', action: () => mark('bold') },
      { icon: <Italic size={15} />, title: 'Italic', action: () => mark('italic') },
      { icon: <Underline size={15} />, title: 'Underline', action: () => mark('underline') },
      { icon: <Strikethrough size={15} />, title: 'Strikethrough', action: () => mark('strikethrough') },
      { icon: <Code size={15} />, title: 'Code', action: () => mark('code') },
    ],
    [
      { icon: <Quote size={15} />, title: 'Blockquote', action: () => block('blockquote') },
    ],
  ];
  return (
    <div className="flex items-center flex-wrap gap-0.5 px-3 py-2 border-b" style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <div className="w-px h-4 mx-1.5" style={{ background: 'var(--border)' }} />}
          {group.map((btn, bi) => (
            <button key={bi} type="button" title={btn.title}
              onMouseDown={(e) => { e.preventDefault(); btn.action(); }}
              className="w-7 h-7 flex items-center justify-center rounded transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--border)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
              {btn.icon}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
