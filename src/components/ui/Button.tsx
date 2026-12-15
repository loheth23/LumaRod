import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary';
type ButtonSize = 'md' | 'sm' | 'xl';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  withArrow?: boolean;
  className?: string;
  children: ReactNode;
}

function ArrowGlyph() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

function buildClass(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  const sizeClass = size === 'sm' ? 'btn--sm' : size === 'xl' ? 'btn--xl' : '';
  return ['btn', `btn--${variant}`, sizeClass, className].filter(Boolean).join(' ');
}

export function Button({
  variant = 'primary',
  size = 'md',
  withArrow = false,
  className,
  children,
  type = 'button',
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buildClass(variant, size, className)} {...rest}>
      {children}
      {withArrow && <ArrowGlyph />}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  withArrow = false,
  className,
  children,
  to,
  ...rest
}: BaseProps & LinkProps) {
  return (
    <Link to={to} className={buildClass(variant, size, className)} {...rest}>
      {children}
      {withArrow && <ArrowGlyph />}
    </Link>
  );
}

export function AnchorButton({
  variant = 'primary',
  size = 'md',
  withArrow = false,
  className,
  children,
  ...rest
}: BaseProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buildClass(variant, size, className)} {...rest}>
      {children}
      {withArrow && <ArrowGlyph />}
    </a>
  );
}
