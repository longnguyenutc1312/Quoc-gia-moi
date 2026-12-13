import { Fragment } from 'react';
import { CodexTerm } from './CodexTerm';

interface CodexTextProps {
  text: string;
  className?: string;
}

const TOKEN_REGEX = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;

export function CodexText({ text, className }: CodexTextProps) {
  const parts: Array<{ type: 'text'; value: string } | { type: 'codex'; id: string; label: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  TOKEN_REGEX.lastIndex = 0;
  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'codex', id: match[1], label: match[2] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part.type === 'text' ? (
          <Fragment key={idx}>{part.value}</Fragment>
        ) : (
          <CodexTerm key={`${part.id}-${idx}`} codexId={part.id} label={part.label} />
        ),
      )}
    </span>
  );
}
