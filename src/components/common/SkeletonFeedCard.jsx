import React from 'react';
import { ContentCard } from './ContentCard';

/**
 * SkeletonFeedCard Component
 * Resilient placeholder representation rendered during asynchronous feed fetching or transitions.
 */
export function SkeletonFeedCard() {
  return (
    <ContentCard title="Recent Updates" titleIcon="⚡">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {[1, 2, 3].map((key) => (
          <div key={key} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            {/* Avatar skeleton */}
            <div
              className="skeleton-pulse skeleton-avatar"
              style={{ width: '36px', height: '36px', flexShrink: 0 }}
            />
            {/* Content lines skeleton */}
            <div style={{ flex: 1 }}>
              <div className="skeleton-pulse skeleton-text medium" style={{ height: '12px', marginBottom: '8px' }} />
              <div className="skeleton-pulse skeleton-text short" style={{ height: '9px', marginBottom: '6px' }} />
            </div>
          </div>
        ))}
      </div>
    </ContentCard>
  );
}
