import { Fragment, type ReactNode } from 'react';
import Tex from './Tex';

//Light markup for course text:
//$$...$$ block LaTeX on its own line (equation systems), $...$ inline LaTeX,
//bold with double asterisks, V_b and R_{eq} subscripts, I^2 and 10^{-3} superscripts.
const MATH = /(\$\$[^$]+\$\$|\$[^$]+\$)/g;
const TOKEN = /(\*\*[^*]+\*\*|[_^]\{[^}]+\}|[_^][A-Za-z0-9]+)/g;

export function renderRich(text: string): ReactNode[] {
  return text.split(MATH).map((chunk, i) =>
    chunk.length > 4 && chunk.startsWith('$$') && chunk.endsWith('$$') ? (
      <Tex key={`b${i}`} math={chunk.slice(2, -2)} block className="tex-block" />
    ) : chunk.length > 2 && chunk.startsWith('$') && chunk.endsWith('$') ? (
      <Tex key={`m${i}`} math={chunk.slice(1, -1)} />
    ) : (
      <Fragment key={`t${i}`}>{renderPlain(chunk)}</Fragment>
    ),
  );
}

function renderPlain(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold text-ink-950">
          {renderRich(part.slice(2, -2))}
        </strong>
      );
    }
    if (part[0] === '_' || part[0] === '^') {
      const inner = part[1] === '{' ? part.slice(2, -1) : part.slice(1);
      return part[0] === '_' ? (
        <sub key={i} className="text-[0.72em]">{inner}</sub>
      ) : (
        <sup key={i} className="text-[0.72em]">{inner}</sup>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type RichTextProps = { text: string; className?: string; as?: 'p' | 'span' | 'div' };

export default function RichText({ text, className, as: Tag = 'span' }: RichTextProps) {
  return <Tag className={className}>{renderRich(text)}</Tag>;
}
