import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/** One card on the friends page; `children` are the actions beside "profile" and "scrap". */
function MemberCard({ member, children }) {
  return (
    <div className="friend-directory-card">
      <Link to={`/profile/${member.name}`} className="friend-avatar-wrap">
        <img src={member.avatar} alt={member.fullName} className="friend-directory-img" />
      </Link>

      <div className="friend-info-block">
        <Link to={`/profile/${member.name}`} className="orkut-link friend-card-name">
          {member.fullName}
        </Link>
        <span className="friend-card-status">{member.status || `@${member.name}`}</span>
        <div className="friend-actions-bar">{children}</div>
      </div>
    </div>
  );
}

export function FriendsView({ friends, incoming, outgoing, profile, isOwnProfile, status, isBusy, onAccept, onRemove, onNavigateTab }) {
  const [filterQuery, setFilterQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState('ALL');

  const firstLetter = (f) => f.fullName.charAt(0).toUpperCase();
  const letters = ['ALL', ...new Set(friends.map(firstLetter))];

  const filteredFriends = friends.filter(
    (f) =>
      f.fullName.toLowerCase().includes(filterQuery.toLowerCase()) &&
      (activeLetter === 'ALL' || firstLetter(f) === activeLetter)
  );

  return (
    <div className="orkut-friends-page">
      <div className="friends-top-header">
        <div className="title-breadcrumb">
          <span className="orkut-link" onClick={() => onNavigateTab('profile')}>
            {profile.name}
          </span>
          <span className="breadcrumb-arrow">&gt;</span>
          <span className="current-crumb">Friends</span>
          <span className="count-badge">({friends.length})</span>
        </div>

        <input
          type="text"
          placeholder="Filter friends by name..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="friend-search-input"
        />
      </div>

      {isOwnProfile && incoming.length > 0 && (
        <section className="orkut-card" aria-label="Friend requests">
          <div className="card-header">
            <span className="card-title">Friend Requests ({incoming.length})</span>
          </div>
          <div className="card-body friends-grid-body">
            <div className="friends-card-grid">
              {incoming.map((f) => (
                <MemberCard key={f.friendshipId} member={f}>
                  <button type="button" className="btn-primary" disabled={isBusy} onClick={() => onAccept(f)}>
                    Accept
                  </button>
                  <button type="button" className="btn-subtle" disabled={isBusy} onClick={() => onRemove(f)}>
                    Decline
                  </button>
                </MemberCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {isOwnProfile && outgoing.length > 0 && (
        <section className="orkut-card" aria-label="Sent requests">
          <div className="card-header">
            <span className="card-title">Sent Requests ({outgoing.length})</span>
          </div>
          <div className="card-body friends-grid-body">
            <div className="friends-card-grid">
              {outgoing.map((f) => (
                <MemberCard key={f.friendshipId} member={f}>
                  <button type="button" className="btn-subtle" disabled={isBusy} onClick={() => onRemove(f)}>
                    Cancel request
                  </button>
                </MemberCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Alphabet filter strip */}
      {letters.length > 2 && (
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
      )}

      <section className="orkut-card" aria-label="All friends">
        <div className="card-header">
          <span className="card-title">All Friends ({filteredFriends.length})</span>
        </div>
        <div className="card-body friends-grid-body">
          {status || filteredFriends.length === 0 ? (
            <p role="status">
              {status ||
                (friends.length > 0
                  ? 'No friends match your filter.'
                  : isOwnProfile
                    ? 'No friends yet. Use the search box at the top to find a member, open their profile and choose "add as friend".'
                    : 'No friends yet.')}
            </p>
          ) : (
            <div className="friends-card-grid">
              {filteredFriends.map((f) => (
                <MemberCard key={f.friendshipId} member={f}>
                  <Link to={`/scrapbook/${f.name}`} className="orkut-link action-sm">
                    scrap
                  </Link>
                  {isOwnProfile && (
                    <>
                      <span className="bullet-sep">&middot;</span>
                      <button
                        type="button"
                        className="orkut-link action-sm remove-friend-btn"
                        disabled={isBusy}
                        onClick={() => onRemove(f, true)}
                      >
                        remove
                      </button>
                    </>
                  )}
                </MemberCard>
              ))}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .orkut-friends-page > section {
          margin-bottom: 8px;
        }

        .remove-friend-btn {
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
        }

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
