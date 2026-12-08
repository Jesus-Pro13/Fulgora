import type { ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  style?: 'primary' | 'secondary' | 'ghost' | 'danger';
  type?: 'button' | 'submit';
  disabled?: boolean;
  full?: boolean;
  className?: string;
  fnClick?: () => void;
};

const STYLES: Record<NonNullable<ButtonProps['style']>, string> = {
  primary:
    'bg-brand-500 text-brand-ink shadow-[0_4px_0_var(--color-brand-edge)] hover:bg-brand-600 active:shadow-none',
  secondary:
    'bg-ink-50 text-ink-800 border-2 border-ink-300 shadow-[0_4px_0_var(--color-ink-300)] hover:bg-ink-100 active:shadow-none',
  ghost: 'bg-transparent text-brand-700 hover:bg-ink-200 shadow-none',
  danger: 'bg-bad-500 text-white shadow-[0_4px_0_var(--color-bad-800)] hover:brightness-110 active:shadow-none',
};

//Button with a 3D bottom edge that sinks on press.
export default function Button({
  children,
  style = 'primary',
  type = 'button',
  disabled = false,
  full = false,
  className = '',
  fnClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={fnClick}
      className={[
        'min-h-12 rounded-2xl px-5 py-3 text-base font-extrabold uppercase tracking-wide transition',
        'active:translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-700',
        'disabled:cursor-not-allowed disabled:bg-ink-300 disabled:text-ink-600 disabled:shadow-[0_4px_0_var(--color-ink-400)] disabled:translate-y-0 disabled:border-transparent',
        STYLES[style],
        full ? 'w-full' : '',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  );
}
