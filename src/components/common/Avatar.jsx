import React, { useState } from 'react';

/**
 * Avatar Component
 * Atomic design element for user profile images with lazy loading,
 * graceful fallback handling, and online status badge indicator.
 */
export function Avatar({
  src,
  alt = 'User avatar',
  size = 'md',
  online = false,
  shape = 'square',
  className = '',
  onClick
}) {
  const [hasError, setHasError] = useState(false);

  // Derive initials for fallback state
  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const sizePixels = {
    xs: 24,
    sm: 36,
    md: 48,
    lg: 58,
    xl: 140
  }[size] || 48;

  const dimensionStyle = {
    width: `${sizePixels}px`,
    height: `${sizePixels}px`,
    borderRadius: shape === 'circle' ? '9999px' : '3px'
  };

  return (
    <div
      className={`orkiva-avatar-frame ${onClick ? 'clickable' : ''} ${className}`}
      style={{
        ...dimensionStyle,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EAE2F8',
        border: '1px solid #D8CBF0',
        overflow: 'hidden',
        flexShrink: 0,
        cursor: onClick ? 'pointer' : 'default'
      }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
      aria-label={alt}
    >
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block'
          }}
        />
      ) : (
        <span
          style={{
            color: '#4B2C85',
            fontSize: sizePixels < 30 ? '10px' : sizePixels < 60 ? '12px' : '22px',
            fontWeight: 700,
            userSelect: 'none',
            letterSpacing: '0.05em'
          }}
          aria-hidden="true"
        >
          {getInitials(alt)}
        </span>
      )}

      {online && (
        <span
          style={{
            position: 'absolute',
            bottom: '2px',
            right: '2px',
            width: '8px',
            height: '8px',
            backgroundColor: 'var(--color-status-online, #3bb344)',
            border: '1.5px solid #FFFFFF',
            borderRadius: '9999px'
          }}
          title="Online now"
          aria-label="Online status: active"
        />
      )}
    </div>
  );
}
