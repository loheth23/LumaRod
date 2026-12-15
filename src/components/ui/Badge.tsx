import type { SeverityLevel } from '../../types/lumarod';

type BadgeTone = SeverityLevel | 'simulated' | 'accent';

interface BadgeProps {
  tone?: BadgeTone;
  label: string;
  title?: string;
  className?: string;
}

export function StatusBadge({ tone = 'nominal', label, title, className }: BadgeProps) {
  const classes = ['lr-badge', `lr-badge--${tone}`, className].filter(Boolean).join(' ');
  return (
    <span className={classes} title={title}>
      {label}
    </span>
  );
}
