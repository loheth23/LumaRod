import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  open?: boolean;
  noLift?: boolean;
  className?: string;
  children?: ReactNode;
}

export function Card({
  title,
  subtitle,
  open = false,
  noLift = true,
  className,
  children,
}: CardProps) {
  const classes = [
    'card',
    open ? 'card--open' : '',
    noLift ? 'm-nolift' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={classes}>
      {title && <h3>{title}</h3>}
      {subtitle && <p>{subtitle}</p>}
      {children}
    </article>
  );
}
