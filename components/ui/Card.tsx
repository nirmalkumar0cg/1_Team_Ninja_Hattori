import type { HTMLAttributes } from 'react';

export type CardProps = HTMLAttributes<HTMLDivElement>;

/**
 * Frosted clinical card with 1px border elevation and dark-mode contrast.
 */
export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md transition-colors duration-200 dark:shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:p-6 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
