import katex from 'katex';

type TexProps = {
  //LaTeX source of the expression.
  math: string;
  //true renders a centered display formula on its own line.
  block?: boolean;
  className?: string;
};

const cache = new Map<string, string>();

function render(math: string, block: boolean): string {
  const key = `${block ? 'B' : 'I'}|${math}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(math, { displayMode: block, throwOnError: false, strict: 'ignore', output: 'html' });
    cache.set(key, html);
  }
  return html;
}

//Renders LaTeX with KaTeX. The HTML comes from KaTeX output of course-authored strings, never user input.
export default function Tex({ math, block = false, className = '' }: TexProps) {
  return <span className={`tex ${className}`} dangerouslySetInnerHTML={{ __html: render(math, block) }} />;
}
