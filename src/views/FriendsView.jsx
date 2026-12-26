import React, { useState } from 'react';

export function FriendsView({
  friends,
  profile,
  onSelectFriend,
  onNavigateTab,
  onOpenMessageModal
}) {
  const [filterQuery, setFilterQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState('ALL');

  const letters = ['ALL', 'A', 'B', 'D', 'N', 'P', 'R', 'S', 'V'];

  const filteredFriends = friends.filter((f) => {
    const matchName = f.fullName.toLowerCase().includes(filterQuery.toLowerCase());
    const matchLetter =
      activeLetter === 'ALL' || f.name.toUpperCase().startsWith(activeLetter);
    return matchName && matchLetter;
  });

  return (
    <div className="orkut-friends-page">
      <div className="friends-top-header">
        <div className="title-breadcrumb">
          <span className="orkut-link" onClick={() => onNavigateTab('profile')}>
            {profile.name}
          </span>
          <span className="breadcrumb-arrow">&gt;</span>
          <span className="current-crumb">Friends</span>
          <span className="count-badge">({friends.length + 118} friends)</span>
        </div>

        <input
          type="text"
          placeholder="Filter friends by name..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="friend-search-input"
        />
      </div>

      {/* Alphabet filter strip */}
      <div className="alphabet-bar">
        {letters.map((char) => (
          <span
            key={char}
            className={`letter-choice ${activeLetter === char ? 'active' : ''}`}
            onClick={() => setActiveLetter(char)}
          >
            {char}
          </span>
        ))}
      </div>

      <div className="orkut-card">
        <div className="card-header">
          <span className="card-title">
            All Friends ({filteredFriends.length})
          </span>
        </div>
        <div className="card-body friends-grid-body">
          <div className="friends-card-grid">
            {filteredFriends.map((f) => (
              <div key={f.id} className="friend-directory-card">
                <div
                  className="friend-avatar-wrap"
                  onClick={() => onSelectFriend(f)}
                >
                  <img
                    src={f.avatar}
                    alt={f.fullName}
                    className="friend-directory-img"
                  />
                </div>

                <div className="friend-info-block">
                  <span
                    className="orkut-link friend-card-name"
                    onClick={() => onSelectFriend(f)}
                  >
                    {f.fullName}
                  </span>
                  <span className="friend-card-status">{f.status}</span>
                  <span className="friend-mutual-count">
                    {f.mutualFriends} mutual friends
                  </span>

                  <div className="friend-actions-bar">
                    <span
                      className="orkut-link action-sm"
                      onClick={() => onSelectFriend(f)}
                    >
                      profile
                    </span>
                    <span className="bullet-sep">&middot;</span>
                    <span
                      className="orkut-link action-sm"
                      onClick={() => {
                        onSelectFriend(f);
                        onNavigateTab('scrapbook');
                      }}
                    >
                      scrap
                    </span>
                    <span className="bullet-sep">&middot;</span>
                    <span
                      className="orkut-link action-sm"
                      onClick={() => onOpenMessageModal(f)}
                    >
                      message
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .orkut-friends-page {
          width: 100%;
        }

        .friends-top-header {
          background: #ffffff;
          border: 1px solid #D8CBF0;
          border-radius: 4px;
          padding: 8px 12px;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .title-breadcrumb {
          font-size: 13px;
          font-weight: bold;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .count-badge {
          color: #777777;
          font-weight: normal;
          font-size: 11px;
        }

        .friend-search-input {
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 3px 8px;
          font-size: 11px;
          font-family: Arial, sans-serif;
          outline: none;
          width: 180px;
        }

        .alphabet-bar {
          background: #F6F3FC;
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 4px 8px;
          margin-bottom: 10px;
          display: flex;
          gap: 8px;
          font-size: 11px;
          color: #6A42B8;
        }

        .letter-choice {
          cursor: pointer;
          font-weight: bold;
          padding: 1px 4px;
          border-radius: 2px;
        }

        .letter-choice:hover {
          text-decoration: underline;
          color: #4B2C85;
        }

        .letter-choice.active {
          background: #6A42B8;
          color: #ffffff;
        }

        .friends-card-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .friend-directory-card {
          border: 1px solid #D8CBF0;
          background: #ffffff;
          border-radius: 4px;
          padding: 8px;
          display: flex;
          gap: 8px;
        }

        .friend-avatar-wrap {
          width: 58px;
          height: 58px;
          border: 1px solid #D8CBF0;
          overflow: hidden;
          cursor: pointer;
          flex-shrink: 0;
        }

        .friend-directory-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .friend-info-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          font-size: 11px;
          min-width: 0;
        }

        .friend-card-name {
          font-weight: bold;
          font-size: 12px;
          margin-bottom: 2px;
        }

        .friend-card-status {
          color: #666666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 10.5px;
          margin-bottom: 2px;
        }

        .friend-mutual-count {
          color: #888888;
          font-size: 10px;
          margin-bottom: 4px;
        }

        .friend-actions-bar {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10.5px;
        }

        .action-sm {
          font-size: 10.5px;
        }

        @media (max-width: 820px) {
          .friends-card-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}
