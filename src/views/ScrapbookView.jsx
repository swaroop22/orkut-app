import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export function ScrapbookView({
  profile,
  currentUserId,
  scraps,
  total,
  status,
  hasMore,
  onLoadOlder,
  onAddScrap,
  onReply,
  onDeleteScrap,
  onNavigateTab
}) {
  const [scrapMessage, setScrapMessage] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [replyText, setReplyText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const canDelete = (scrap) => Boolean(currentUserId) && [scrap.senderId, scrap.receiverId].includes(currentUserId);

  // Run a request; text the member typed is only cleared once it succeeds
  const run = async (action, onDone, failure) => {
    if (isBusy) return;
    setIsBusy(true);
    setError('');
    try {
      await action();
      onDone();
    } catch {
      setError(failure);
    } finally {
      setIsBusy(false);
    }
  };

  const handlePostScrap = (e) => {
    e.preventDefault();
    if (!scrapMessage.trim()) return;
    run(
      () => onAddScrap(scrapMessage.trim(), isPrivate),
      () => {
        setScrapMessage('');
        setIsPrivate(false);
      },
      'Your scrap was not sent. Please try again.'
    );
  };

  const handleSendReply = (scrap) => {
    if (!replyText.trim()) return;
    run(
      () => onReply(scrap, replyText.trim()),
      () => {
        setReplyText('');
        setActiveReplyId(null);
      },
      'Your reply was not sent. Please try again.'
    );
  };

  const filteredScraps = scraps.filter(
    (s) =>
      s.author.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.message.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="orkut-scrapbook-page">
      {/* Page Title Bar */}
      <div className="scrapbook-page-header">
        <div className="title-breadcrumb">
          <span
            className="orkut-link"
            onClick={() => onNavigateTab('profile')}
          >
            {profile.name}
          </span>
          <span className="breadcrumb-arrow">&gt;</span>
          <span className="current-crumb">Scrapbook</span>
          <span className="scrap-count-badge">({total} scraps)</span>
        </div>

        <div className="scrap-search-bar">
          <input
            type="text"
            placeholder="Search scraps..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="search-scrap-input"
          />
        </div>
      </div>

      <div className="scrapbook-layout-grid">
        {/* Left Column: Mini Profile & Shortcuts */}
        <aside className="scrapbook-left-nav">
          <div className="orkut-card mini-profile-card">
            <div className="mini-photo-wrap">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="mini-photo-img"
              />
            </div>
            <div className="mini-details">
              <h3 className="mini-name">{profile.name}</h3>
              {profile.statusQuote && <p className="mini-quote">&ldquo;{profile.statusQuote}&rdquo;</p>}
              <div className="mini-nav-list">
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('profile')}
                >
                  &raquo; view profile
                </span>
                <span className="mini-link active-link">
                  &raquo; scrapbook ({total})
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('profile')}
                >
                  &raquo; photos
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('friends')}
                >
                  &raquo; friends
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('communities')}
                >
                  &raquo; communities
                </span>
              </div>
            </div>
          </div>

          <div className="orkut-card scrap-tip-card">
            <div className="card-header">
              <span className="card-title">Scrapbook Tips</span>
            </div>
            <div className="card-body tips-body">
              <p>
                Scraps are public unless you mark them private. The sender and
                {' '}{profile.name} can delete a scrap at any time.
              </p>
            </div>
          </div>
        </aside>

        {/* Right Main Column: Composer and Scraps Stream */}
        <main className="scrapbook-main-stream">
          {error && <p className="scrap-error" role="alert">{error}</p>}

          {/* Scrap Composer Card */}
          <div className="orkut-card composer-card">
            <div className="card-header">
              <span className="card-title">
                <span className="scrap-icon-small">✉</span> Write a scrap for {profile.name}
              </span>
            </div>
            <div className="card-body">
              {currentUserId ? (
              <form onSubmit={handlePostScrap}>
                {/* Emoji shortcuts */}
                <div className="toolbar-row">
                  <button
                    type="button"
                    className="toolbar-emoji-btn"
                    onClick={() => setScrapMessage(scrapMessage + ' ❤️')}
                  >
                    ❤️
                  </button>
                  <button
                    type="button"
                    className="toolbar-emoji-btn"
                    onClick={() => setScrapMessage(scrapMessage + ' 😊')}
                  >
                    😊
                  </button>
                  <button
                    type="button"
                    className="toolbar-emoji-btn"
                    onClick={() => setScrapMessage(scrapMessage + ' 🎉')}
                  >
                    🎉
                  </button>
                  <button
                    type="button"
                    className="toolbar-emoji-btn"
                    onClick={() => setScrapMessage(scrapMessage + ' ✨')}
                  >
                    ✨
                  </button>
                </div>

                <textarea
                  rows={4}
                  className="scrap-textarea"
                  placeholder={`Leave a friendly note, wish or scrap for ${profile.name}...`}
                  value={scrapMessage}
                  onChange={(e) => setScrapMessage(e.target.value)}
                  maxLength={2000}
                />

                <div className="composer-bottom-bar">
                  <label className="private-checkbox-label">
                    <input
                      type="checkbox"
                      checked={isPrivate}
                      onChange={(e) => setIsPrivate(e.target.checked)}
                    />
                    <span>private scrap (only you and {profile.name} can see this)</span>
                  </label>

                  <button type="submit" className="btn-primary post-scrap-btn" disabled={isBusy}>
                    post scrap
                  </button>
                </div>
              </form>
              ) : (
                <Link to="/auth" className="orkut-link">Sign in to write a scrap</Link>
              )}
            </div>
          </div>

          {/* Scraps Stream */}
          <div className="orkut-card scraps-listing-card">
            <div className="card-header pagination-header">
              <span className="card-title">
                Showing {filteredScraps.length} of {total} scraps
              </span>
            </div>

            <div className="card-body scraps-listing-body">
              {status || filteredScraps.length === 0 ? (
                <div className="no-scraps-notice" role="status">
                  {status || (searchFilter ? 'No scraps matched your search.' : 'No scraps yet.')}
                </div>
              ) : (
                filteredScraps.map((s, idx) => (
                  <div
                    key={s.id}
                    className={`scrap-full-row ${idx < filteredScraps.length - 1 ? 'bordered' : ''}`}
                  >
                    <div className="scrap-user-col">
                      <img
                        src={s.avatar}
                        alt={s.author}
                        className="scrap-avatar-thumb"
                      />
                      <Link to={`/profile/${s.username}`} className="orkut-link scrap-user-name">
                        {s.author}
                      </Link>
                    </div>

                    <div className="scrap-content-col">
                      <div className="scrap-header-meta">
                        <span className="scrap-timestamp">{s.timeAgo}</span>
                        <div className="scrap-actions-group">
                          {currentUserId && (
                            <span
                              className="orkut-link scrap-action-link"
                              onClick={() => {
                                setReplyText('');
                                setActiveReplyId(activeReplyId === s.id ? null : s.id);
                              }}
                            >
                              reply
                            </span>
                          )}
                          {canDelete(s) && (
                            <>
                              <span className="bullet-sep">&middot;</span>
                              <span className="orkut-link scrap-action-link" onClick={() => onDeleteScrap(s.id)}>
                                delete
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="scrap-message-body">
                        {s.isPrivate && <strong>🔒 Private: </strong>}
                        {s.message}
                      </div>

                      {/* Threaded Reply */}
                      {s.replies?.map((reply) => (
                        <div key={reply.id} className="scrap-threaded-reply">
                          <img src={reply.avatar} alt={reply.author} className="reply-avatar-thumb" />
                          <div className="reply-body-box">
                            <div className="reply-meta-line">
                              <Link to={`/profile/${reply.username}`} className="orkut-link author-name-link">
                                {reply.author}
                              </Link>
                              <span className="reply-timestamp">{reply.timeAgo}</span>
                              {canDelete(reply) && (
                                <span className="orkut-link scrap-action-link" onClick={() => onDeleteScrap(reply.id)}>
                                  delete
                                </span>
                              )}
                            </div>
                            <div className="reply-text-content">{reply.message}</div>
                          </div>
                        </div>
                      ))}

                      {/* Inline Reply Composer */}
                      {activeReplyId === s.id && (
                        <div className="inline-reply-box">
                          <input
                            type="text"
                            placeholder="Type a reply to this scrap..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            maxLength={2000}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSendReply(s);
                            }}
                            className="inline-reply-input"
                            autoFocus
                          />
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => handleSendReply(s)}
                            disabled={isBusy}
                          >
                            Reply
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {hasMore && (
              <div className="card-footer pagination-footer">
                <button
                  type="button"
                  className="btn-subtle"
                  disabled={isBusy}
                  onClick={() => run(onLoadOlder, () => {}, 'Older scraps could not be loaded.')}
                >
                  Show older scraps
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      <style>{`
        .scrap-error {
          color: var(--color-status-error, #dc2626);
          margin-bottom: 8px;
        }

        .orkut-scrapbook-page {
          width: 100%;
        }

        .scrapbook-page-header {
          background: #ffffff;
          border: 1px solid #D8CBF0;
          border-radius: 4px;
          padding: 8px 12px;
          margin-bottom: 10px;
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

        .breadcrumb-arrow {
          color: #888888;
          font-weight: normal;
        }

        .current-crumb {
          color: #4B2C85;
        }

        .scrap-count-badge {
          color: #777777;
          font-weight: normal;
          font-size: 11px;
        }

        .search-scrap-input {
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 3px 8px;
          font-size: 11px;
          font-family: Arial, sans-serif;
          outline: none;
          width: 170px;
        }

        .scrapbook-layout-grid {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .scrapbook-left-nav {
          width: 210px;
          flex-shrink: 0;
        }

        .mini-profile-card {
          padding: 8px;
        }

        .mini-photo-wrap {
          width: 100%;
          height: 190px;
          overflow: hidden;
          border: 1px solid #D8CBF0;
          margin-bottom: 6px;
        }

        .mini-photo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
        }

        .mini-details {
          font-size: 11px;
        }

        .mini-name {
          font-size: 14px;
          color: #4B2C85;
          margin-bottom: 2px;
        }

        .mini-quote {
          font-style: italic;
          color: #666666;
          margin-bottom: 8px;
          line-height: 1.3;
        }

        .mini-nav-list {
          border-top: 1px solid #D8CBF0;
          padding-top: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .mini-link {
          font-size: 11px;
        }

        .active-link {
          font-weight: bold;
          color: #4B2C85;
          font-size: 11px;
        }

        .tips-body {
          font-size: 11px;
          line-height: 1.4;
          color: #555555;
        }

        .scrapbook-main-stream {
          flex: 1;
          min-width: 0;
        }

        .composer-card {
          margin-bottom: 10px;
        }

        .toolbar-row {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-bottom: 6px;
        }

        .toolbar-btn {
          background: #F6F3FC;
          border: 1px solid #D8CBF0;
          border-radius: 2px;
          font-size: 11px;
          font-weight: bold;
          padding: 2px 7px;
          cursor: pointer;
          color: #4B2C85;
        }

        .toolbar-btn.italic {
          font-style: italic;
          font-family: Georgia, serif;
        }

        .toolbar-btn.underline {
          text-decoration: underline;
        }

        .toolbar-sep {
          color: #cccccc;
          margin: 0 4px;
        }

        .toolbar-emoji-btn {
          background: transparent;
          border: none;
          font-size: 13px;
          cursor: pointer;
          padding: 0 2px;
        }

        .scrap-textarea {
          width: 100%;
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 6px;
          font-size: 12px;
          font-family: Arial, sans-serif;
          outline: none;
          resize: vertical;
        }

        .composer-bottom-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 6px;
        }

        .private-checkbox-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #555555;
          cursor: pointer;
        }

        .post-scrap-btn {
          font-size: 11px;
          padding: 4px 12px;
        }

        .pagination-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .pagination-controls {
          font-size: 11px;
        }

        .pagination-dead {
          color: #888888;
        }

        .scraps-listing-body {
          padding: 0;
        }

        .scrap-full-row {
          display: flex;
          gap: 12px;
          padding: 10px 12px;
        }

        .scrap-full-row.bordered {
          border-bottom: 1px solid #D8CBF0;
        }

        .scrap-user-col {
          width: 70px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .scrap-avatar-thumb {
          width: 52px;
          height: 52px;
          border: 1px solid #D8CBF0;
          object-fit: cover;
          margin-bottom: 4px;
        }

        .scrap-user-name {
          font-weight: bold;
          font-size: 11px;
          line-height: 1.25;
          word-break: break-word;
        }

        .scrap-content-col {
          flex: 1;
          font-size: 11px;
        }

        .scrap-header-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
          border-bottom: 1px dotted #D8CBF0;
          padding-bottom: 4px;
        }

        .scrap-timestamp {
          color: #888888;
          font-size: 10.5px;
        }

        .scrap-actions-group {
          font-size: 11px;
        }

        .scrap-action-link {
          font-size: 11px;
        }

        .scrap-message-body {
          font-size: 12px;
          color: #222222;
          line-height: 1.45;
          margin-bottom: 8px;
        }

        .scrap-threaded-reply {
          background: #F6F3FC;
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 6px 8px;
          display: flex;
          gap: 8px;
          margin-top: 6px;
        }

        .reply-avatar-thumb {
          width: 32px;
          height: 32px;
          border: 1px solid #D8CBF0;
          object-fit: cover;
          flex-shrink: 0;
        }

        .reply-body-box {
          flex: 1;
        }

        .reply-meta-line {
          display: flex;
          justify-content: space-between;
          font-size: 10.5px;
          margin-bottom: 2px;
        }

        .reply-timestamp {
          color: #888888;
        }

        .reply-text-content {
          font-size: 11.5px;
          color: #333333;
        }

        .inline-reply-box {
          display: flex;
          gap: 6px;
          margin-top: 8px;
        }

        .inline-reply-input {
          flex: 1;
          border: 1px solid #D8CBF0;
          border-radius: 2px;
          padding: 3px 6px;
          font-size: 11px;
          font-family: Arial, sans-serif;
          outline: none;
        }

        .pagination-footer {
          background: #F6F3FC;
          border-top: 1px solid #D8CBF0;
          padding: 6px 12px;
          font-size: 10.5px;
          color: #777777;
          text-align: right;
        }

        .no-scraps-notice {
          padding: 16px;
          text-align: center;
          color: #777777;
        }
      `}</style>
    </div>
  );
}
