import React from 'react';

/**
 * ContentCard Component
 * Enterprise semantic card container adhering to HTML5 sectioning and WCAG 2.1 AA landmarks.
 */
export function ContentCard({
  id,
  title,
  titleIcon,
  count,
  actionLabel,
  onAction,
  children,
  className = '',
  bodyClassName = ''
}) {
  return (
    <section
      id={id}
      className={`orkut-card ${className}`}
      aria-labelledby={id ? `${id}-heading` : undefined}
    >
      {title && (
        <header className="card-header">
          <h2
            id={id ? `${id}-heading` : undefined}
            className="card-title"
          >
            {titleIcon && <span className="card-title-icon" aria-hidden="true">{titleIcon}</span>}
            <span>{title}</span>
            {typeof count === 'number' && (
              <span className="card-title-count" style={{ fontWeight: 'normal', color: 'var(--color-text-header)' }}>
                ({count})
              </span>
            )}
          </h2>

          {actionLabel && (
            <button
              type="button"
              className="card-action"
              onClick={onAction}
              aria-label={`${actionLabel} for ${title}`}
            >
              {actionLabel} &raquo;
            </button>
          )}
        </header>
      )}

      <div className={`card-body ${bodyClassName}`}>
        {children}
      </div>
    </section>
  );
}
