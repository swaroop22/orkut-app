import React from 'react';

/**
 * Badge Component
 * Atomic badge for karma rating indicators, friend counts, notification tags,
 * and social sentiment indicators with WCAG AA compliance.
 */
export function Badge({
  variant = 'pill',
  label,
  count,
  icon,
  title,
  color,
  className = ''
}) {
  if (variant === 'karma') {
    // Karma rating (1-3 icons)
    const rating = Math.max(1, Math.min(3, count || 1));
    return (
      <span
        className={`badge-karma ${className}`}
        title={title || `${label}: ${rating} of 3`}
        aria-label={`${label}: ${rating} of 3`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '2px',
          color: color || '#6A42B8',
          fontSize: '12px'
        }}
      >
        {Array.from({ length: rating }).map((_, i) => (
          <span key={i} aria-hidden="true">
            {icon}
          </span>
        ))}
      </span>
    );
  }

  if (variant === 'count') {
    return (
      <span
        className={`badge-counter ${className}`}
        style={{
          background: 'var(--color-surface-accent, #F6F3FC)',
          color: 'var(--color-brand-primary, #6A42B8)',
          border: '1px solid var(--color-border-card, #D8CBF0)',
          borderRadius: '9999px',
          padding: '1px 6px',
          fontSize: '10px',
          fontWeight: 700,
          marginLeft: '4px'
        }}
        aria-label={`${count} items`}
      >
        {count}
      </span>
    );
  }

  // Default pill badge
  return (
    <span
      className={`badge-pill ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        backgroundColor: color ? `${color}18` : 'var(--color-surface-header, #EAE2F8)',
        color: color || 'var(--color-text-header, #4B2C85)',
        border: `1px solid ${color ? `${color}40` : 'var(--color-border-card, #D8CBF0)'}`,
        borderRadius: '3px',
        padding: '2px 6px',
        fontSize: '10px',
        fontWeight: 600
      }}
      title={title}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {label}
    </span>
  );
}
