export type IconName =
  | 'bolt'
  | 'ohm'
  | 'series'
  | 'divider'
  | 'kirchhoff'
  | 'mesh'
  | 'close'
  | 'check'
  | 'clock'
  | 'bulb'
  | 'trophy'
  | 'star'
  | 'left'
  | 'right'
  | 'refresh'
  | 'target'
  | 'x-circle'
  | 'list'
  | 'lock'
  | 'play';

type IconProps = { name: IconName | string; className?: string; title?: string };

//Stroke icons drawn inline so every icon shares the same line width and color.
export default function Icon({ name, className = 'size-6', title }: IconProps) {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': title ? undefined : true,
    role: title ? 'img' : undefined,
  };
  const t = title ? <title>{title}</title> : null;

  switch (name) {
    case 'bolt':
      return (
        <svg {...common}>{t}<path d="M15.5 0.8 3.6 13.9h6.9L7.6 23.2 20.4 9.4h-7.1L15.5 0.8Z" fill="currentColor" stroke="currentColor" strokeWidth={0.6} strokeLinejoin="miter" strokeMiterlimit={10} /></svg>
      );
    case 'ohm':
      return (
        <svg {...common}>{t}<path d="M4 20h4v-3a7 7 0 1 1 8 0v3h4" /></svg>
      );
    case 'series':
      return (
        <svg {...common}>{t}<path d="M2 12h3l1.5-3 3 6 3-6 3 6 1.5-3H22" /></svg>
      );
    case 'divider':
      return (
        <svg {...common}>{t}<path d="M12 2v3l3 1.5-6 3 6 3-6 3 3 1.5V22" /><path d="M16 12h5M18.5 9.5 21 12l-2.5 2.5" /></svg>
      );
    case 'kirchhoff':
      return (
        <svg {...common}>{t}<circle cx="12" cy="12" r="2.4" fill="currentColor" /><path d="M2 12h7M12 2v7M15 12h7M19 9l3 3-3 3M5 9l3 3-3 3M9 5l3 3 3-3" /></svg>
      );
    case 'mesh':
      return (
        <svg {...common}>{t}<rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="M12 5v14" /><path d="M8.5 9.5a3 3 0 1 0 0 5" /><path d="M15.5 9.5a3 3 0 1 1 0 5" /></svg>
      );
    case 'close':
      return (
        <svg {...common}>{t}<path d="M6 6l12 12M18 6 6 18" /></svg>
      );
    case 'check':
      return (
        <svg {...common}>{t}<path d="m4.5 12.5 5 5 10-11" /></svg>
      );
    case 'x-circle':
      return (
        <svg {...common}>{t}<circle cx="12" cy="12" r="9.5" /><path d="m9 9 6 6M15 9l-6 6" /></svg>
      );
    case 'clock':
      return (
        <svg {...common}>{t}<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
      );
    case 'bulb':
      return (
        <svg {...common}>{t}<path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></svg>
      );
    case 'trophy':
      return (
        <svg {...common}>{t}<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 21h8M9 17h6" /></svg>
      );
    case 'star':
      return (
        <svg {...common}>{t}<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z" fill="currentColor" stroke="none" /></svg>
      );
    case 'left':
      return (
        <svg {...common}>{t}<path d="m15 5-7 7 7 7" /></svg>
      );
    case 'right':
      return (
        <svg {...common}>{t}<path d="m9 5 7 7-7 7" /></svg>
      );
    case 'refresh':
      return (
        <svg {...common}>{t}<path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
      );
    case 'target':
      return (
        <svg {...common}>{t}<circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
      );
    case 'list':
      return (
        <svg {...common}>{t}<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
      );
    case 'play':
      return (
        <svg {...common}>{t}<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" stroke="none" /></svg>
      );
    case 'lock':
      return (
        <svg {...common}>{t}<rect x="5" y="10.5" width="14" height="10" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
      );
    default:
      return (
        <svg {...common}>{t}<circle cx="12" cy="12" r="8" /></svg>
      );
  }
}
