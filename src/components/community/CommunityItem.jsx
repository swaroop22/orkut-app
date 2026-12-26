import React from 'react';

/**
 * CommunityItem Component
 * Reusable community row item with themed category badge, member count,
 * and accessible keyboard navigation.
 */
export function CommunityItem({
  community,
  onOpenCommunity,
  onToggleJoin
}) {
  const { name, members, icon, color = '#6A42B8', joined } = community;

  return (
    <div
      className="community-row-item"
      onClick={() => onOpenCommunity && onOpenCommunity(community)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenCommunity && onOpenCommunity(community);
        }
      }}
      aria-label={`${name} community, ${members} members`}
    >
      <div
        className="community-badge-box"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      >
        <span className="comm-badge-icon">{icon}</span>
      </div>

      <div className="community-meta-col">
        <span className="orkut-link comm-name-link">
          {name}
        </span>
        <span className="comm-members-text">
          {members} members
        </span>
      </div>

      {onToggleJoin && (
        <button
          type="button"
          className={joined ? 'btn-subtle comm-join-btn' : 'btn-primary comm-join-btn'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleJoin(community.id);
          }}
          aria-label={joined ? `Leave ${name}` : `Join ${name}`}
        >
          {joined ? 'Joined' : 'Join'}
        </button>
      )}

      <style>{`
        .community-row-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 2px;
          cursor: pointer;
          border-radius: 3px;
          transition: background 0.12s ease;
        }

        .community-row-item:hover {
          background: var(--color-surface-hover, #EFEAF9);
        }

        .community-badge-box {
          width: 30px;
          height: 30px;
          border-radius: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 14px;
          flex-shrink: 0;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }

        .community-meta-col {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }

        .comm-name-link {
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .comm-members-text {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
        }

        .comm-join-btn {
          font-size: 10px;
          padding: 2px 6px;
        }
      `}</style>
    </div>
  );
}
