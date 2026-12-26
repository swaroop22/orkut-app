import React from 'react';
import { Avatar } from '../common/Avatar';
import { ContentCard } from '../common/ContentCard';

/**
 * FriendsGrid Component
 * Modular grid rendering friend items with accessible thumbnails and keyboard interaction.
 */
export function FriendsGrid({
  friends = [],
  onSelectFriend,
  onViewAll,
  maxDisplay = 6,
  totalFriends
}) {
  const displayedFriends = friends.slice(0, maxDisplay);
  const countToShow = typeof totalFriends === 'number' ? totalFriends : friends.length;

  return (
    <ContentCard
      id="friends-grid-section"
      title="My Friends"
      count={countToShow}
      actionLabel="view all"
      onAction={onViewAll}
      bodyClassName="friends-grid-body"
    >
      {displayedFriends.length > 0 ? (
        <div className="friends-row-6" role="list" aria-label="Friends list">
          {displayedFriends.map((friend) => (
            <div
              key={friend.id}
              className="friend-col-cell"
              onClick={() => onSelectFriend && onSelectFriend(friend)}
              role="listitem"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectFriend && onSelectFriend(friend);
                }
              }}
              aria-label={`View ${friend.fullName || friend.name}'s profile`}
            >
              <Avatar
                src={friend.avatar}
                alt={friend.fullName || friend.name}
                size="lg"
                shape="square"
                online={friend.online}
                className="friend-thumb-frame"
              />
              <span className="orkut-link friend-name-label">
                {friend.name || friend.fullName}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="friends-empty-state" style={{ padding: '14px', textAlign: 'center', color: '#777777', fontSize: '11px' }}>
          <span style={{ fontSize: '18px', display: 'block', marginBottom: '4px' }}>👥</span>
          No friends added yet. Search for members above to start connecting!
        </div>
      )}

      <style>{`
        .friends-grid-body {
          padding: 8px 10px;
        }

        .friends-row-6 {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 8px;
          text-align: center;
        }

        .friend-col-cell {
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          border-radius: 3px;
          padding: 2px;
          transition: background 0.15s ease;
        }

        .friend-col-cell:hover {
          background: var(--color-surface-hover, #EFEAF9);
        }

        .friend-thumb-frame {
          width: 58px !important;
          height: 58px !important;
          margin-bottom: 3px;
        }

        .friend-name-label {
          font-size: 11px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 58px;
          display: block;
        }

        @media (max-width: 540px) {
          .friends-row-6 {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </ContentCard>
  );
}
