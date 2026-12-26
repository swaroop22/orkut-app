import React from 'react';

export function HomeView({
  profile,
  friends,
  updates,
  scrapCount,
  communities,
  onNavigateTab,
  onSelectFriend
}) {
  return (
    <div className="orkut-home-page">
      {/* Welcome Banner */}
      <div className="home-welcome-card orkut-card">
        <div className="card-header">
          <span className="card-title">Welcome, {profile.name}!</span>
        </div>
        <div className="card-body welcome-body">
          <div className="welcome-avatar-block">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="welcome-user-pic"
            />
          </div>
          <div className="welcome-stats-block">
            <p className="welcome-greeting">
              Good afternoon, <strong>{profile.name}</strong>! Here is what happened since your last visit:
            </p>
            <div className="stats-badges-row">
              <div
                className="stat-box-link"
                onClick={() => onNavigateTab('scrapbook')}
              >
                <span className="stat-number">{scrapCount}</span>
                <span className="stat-desc">scraps received</span>
              </div>
              <div
                className="stat-box-link"
                onClick={() => onNavigateTab('friends')}
              >
                <span className="stat-number">{friends.length + 118}</span>
                <span className="stat-desc">friends online</span>
              </div>
              <div
                className="stat-box-link"
                onClick={() => onNavigateTab('communities')}
              >
                <span className="stat-number">{communities.length}</span>
                <span className="stat-desc">active communities</span>
              </div>
              <div className="stat-box-link">
                <span className="stat-number">48</span>
                <span className="stat-desc">profile views this week</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="home-two-col-layout">
        {/* Left: Combined Friends Feed */}
        <main className="home-feed-main">
          <div className="orkut-card">
            <div className="card-header">
              <span className="card-title">Network Activity Feed</span>
            </div>
            <div className="card-body">
              <div className="network-stream">
                {updates.map((u) => (
                  <div key={u.id} className="stream-update-item">
                    <img
                      src={u.authorAvatar}
                      alt={u.author}
                      className="stream-avatar-pic"
                    />
                    <div className="stream-content">
                      <div className="stream-line">
                        <span className="orkut-link stream-author">
                          {u.author}
                        </span>{' '}
                        <span>{u.text}</span>
                      </div>
                      <div className="stream-time">{u.timeAgo}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* Right: Birthdays & Shortcuts */}
        <aside className="home-side-panel">
          <div className="orkut-card">
            <div className="card-header">
              <span className="card-title">🎂 Upcoming Birthdays</span>
            </div>
            <div className="card-body birthdays-body">
              <div className="birthday-item">
                <span className="orkut-link" onClick={() => onSelectFriend(friends[0])}>
                  Rohit Sharma
                </span>
                <span className="bday-time">in 3 days (Oct 18)</span>
              </div>
              <div className="birthday-item">
                <span className="orkut-link" onClick={() => onSelectFriend(friends[1])}>
                  Priya Nair
                </span>
                <span className="bday-time">Nov 4</span>
              </div>
            </div>
          </div>

          <div className="orkut-card">
            <div className="card-header">
              <span className="card-title">⚡ Quick Shortcuts</span>
            </div>
            <div className="card-body shortcuts-body">
              <span
                className="orkut-link shortcut-line"
                onClick={() => onNavigateTab('profile')}
              >
                &raquo; View My Profile
              </span>
              <span
                className="orkut-link shortcut-line"
                onClick={() => onNavigateTab('scrapbook')}
              >
                &raquo; Open Scrapbook
              </span>
              <span
                className="orkut-link shortcut-line"
                onClick={() => onNavigateTab('friends')}
              >
                &raquo; Search Friends
              </span>
              <span
                className="orkut-link shortcut-line"
                onClick={() => onNavigateTab('communities')}
              >
                &raquo; Explore Communities
              </span>
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        .orkut-home-page {
          width: 100%;
        }

        .welcome-body {
          display: flex;
          gap: 14px;
          align-items: center;
        }

        .welcome-avatar-block {
          width: 68px;
          height: 68px;
          border: 1px solid #D8CBF0;
          overflow: hidden;
          flex-shrink: 0;
        }

        .welcome-user-pic {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
        }

        .welcome-stats-block {
          flex: 1;
        }

        .welcome-greeting {
          font-size: 12px;
          color: #333333;
          margin-bottom: 8px;
        }

        .stats-badges-row {
          display: flex;
          gap: 12px;
        }

        .stat-box-link {
          background: #F6F3FC;
          border: 1px solid #D8CBF0;
          border-radius: 4px;
          padding: 6px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .stat-box-link:hover {
          background: #EAE2F8;
        }

        .stat-number {
          font-size: 15px;
          font-weight: bold;
          color: #4B2C85;
        }

        .stat-desc {
          font-size: 10.5px;
          color: #666666;
        }

        .home-two-col-layout {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          margin-top: 10px;
        }

        .home-feed-main {
          flex: 1;
          min-width: 0;
        }

        .home-side-panel {
          width: 260px;
          flex-shrink: 0;
        }

        .network-stream {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .stream-update-item {
          display: flex;
          gap: 8px;
          padding-bottom: 8px;
          border-bottom: 1px solid #D8CBF0;
        }

        .stream-update-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .stream-avatar-pic {
          width: 40px;
          height: 40px;
          border: 1px solid #D8CBF0;
          object-fit: cover;
          flex-shrink: 0;
        }

        .stream-content {
          flex: 1;
          font-size: 11px;
        }

        .stream-author {
          font-weight: bold;
        }

        .stream-time {
          font-size: 10px;
          color: #888888;
          margin-top: 2px;
        }

        .birthdays-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 11px;
        }

        .birthday-item {
          display: flex;
          justify-content: space-between;
          padding-bottom: 4px;
          border-bottom: 1px dotted #D8CBF0;
        }

        .birthday-item:last-child {
          border-bottom: none;
        }

        .bday-time {
          color: #777777;
          font-size: 10.5px;
        }

        .shortcuts-body {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 11px;
        }

        .shortcut-line {
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
