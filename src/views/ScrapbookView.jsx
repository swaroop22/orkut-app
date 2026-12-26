import React, { useState } from 'react';

export function ScrapbookView({
  profile,
  scraps,
  onAddScrap,
  onDeleteScrap,
  onNavigateTab
}) {
  const [scrapMessage, setScrapMessage] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [replyInputs, setReplyInputs] = useState({});
  const [activeReplyId, setActiveReplyId] = useState(null);

  // Extended initial scrapbook items for a rich experience
  const [scrapList, setScrapList] = useState([
    ...scraps,
    {
      id: 's_hist_1',
      author: 'Rohit Sharma',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      message: 'Happy early birthday week Divyaa!! Hope you have a blast in Houston this weekend! 🎂🎉',
      timeAgo: '9 days ago',
      reply: {
        author: 'Divyaa Ravi',
        avatar: '/default-avatar.svg',
        message: 'Thanks so much Rohit! You gotta come over for cake! 🍰',
        timeAgo: '8 days ago'
      }
    },
    {
      id: 's_hist_2',
      author: 'Neha Kapoor',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
      message: 'Did you check out the new Mexican coffee place on Westheimer? Best iced horchata latte ever! ✨',
      timeAgo: '2 weeks ago',
      reply: null
    },
    {
      id: 's_hist_3',
      author: 'Vikram S',
      avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=120&q=80',
      message: 'Those beach pictures from your holiday are straight out of National Geographic! What camera did you shoot on?',
      timeAgo: '3 weeks ago',
      reply: {
        author: 'Divyaa Ravi',
        avatar: '/default-avatar.svg',
        message: 'Just a Fujifilm X100V! The film simulations do all the magic :)',
        timeAgo: '3 weeks ago'
      }
    }
  ]);

  const handlePostScrap = (e) => {
    e.preventDefault();
    if (!scrapMessage.trim()) return;

    const newEntry = {
      id: 's_' + Date.now(),
      author: 'You (Visitor)',
      avatar: '/default-avatar.svg',
      message: scrapMessage.trim(),
      isPrivate,
      timeAgo: 'Just now',
      reply: null
    };

    setScrapList([newEntry, ...scrapList]);
    if (onAddScrap) onAddScrap(scrapMessage.trim(), isPrivate);
    setScrapMessage('');
    setIsPrivate(false);
  };

  const handleSendReply = (scrapId) => {
    const text = replyInputs[scrapId];
    if (!text || !text.trim()) return;

    setScrapList(
      scrapList.map((s) => {
        if (s.id === scrapId) {
          return {
            ...s,
            reply: {
              author: profile.name,
              avatar: profile.avatar,
              message: text.trim(),
              timeAgo: 'Just now'
            }
          };
        }
        return s;
      })
    );

    setReplyInputs({ ...replyInputs, [scrapId]: '' });
    setActiveReplyId(null);
  };

  const handleDelete = (scrapId) => {
    setScrapList(scrapList.filter((s) => s.id !== scrapId));
    if (onDeleteScrap) onDeleteScrap(scrapId);
  };

  const filteredScraps = scrapList.filter(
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
          <span className="scrap-count-badge">({scrapList.length} scraps)</span>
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
              <p className="mini-quote">&ldquo;{profile.statusQuote}&rdquo;</p>
              <div className="mini-nav-list">
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('profile')}
                >
                  &raquo; view profile
                </span>
                <span className="mini-link active-link">
                  &raquo; scrapbook ({scrapList.length})
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('profile')}
                >
                  &raquo; photos (12)
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('friends')}
                >
                  &raquo; friends (124)
                </span>
                <span
                  className="orkut-link mini-link"
                  onClick={() => onNavigateTab('communities')}
                >
                  &raquo; communities (18)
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
                Scraps are public messages displayed on {profile.name}&apos;s profile.
                Friends can reply directly to your scraps.
              </p>
            </div>
          </div>
        </aside>

        {/* Right Main Column: Composer and Scraps Stream */}
        <main className="scrapbook-main-stream">
          {/* Scrap Composer Card */}
          <div className="orkut-card composer-card">
            <div className="card-header">
              <span className="card-title">
                <span className="scrap-icon-small">✉</span> Write a scrap for {profile.name}
              </span>
            </div>
            <div className="card-body">
              <form onSubmit={handlePostScrap}>
                {/* Classic Orkut formatting toolbar */}
                <div className="toolbar-row">
                  <button
                    type="button"
                    className="toolbar-btn"
                    onClick={() => setScrapMessage(scrapMessage + '<b>bold</b>')}
                    title="Bold"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    className="toolbar-btn italic"
                    onClick={() => setScrapMessage(scrapMessage + '<i>italic</i>')}
                    title="Italic"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    className="toolbar-btn underline"
                    onClick={() => setScrapMessage(scrapMessage + '<u>underline</u>')}
                    title="Underline"
                  >
                    U
                  </button>
                  <span className="toolbar-sep">|</span>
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
                  autoFocus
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

                  <button type="submit" className="btn-primary post-scrap-btn">
                    post scrap
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Scraps Stream */}
          <div className="orkut-card scraps-listing-card">
            <div className="card-header pagination-header">
              <span className="card-title">
                Showing 1 - {filteredScraps.length} of {scrapList.length} scraps
              </span>
              <div className="pagination-controls">
                <span className="pagination-dead">&lt; newer</span>
                <span className="bullet-sep">&middot;</span>
                <span className="pagination-dead">older &gt;</span>
              </div>
            </div>

            <div className="card-body scraps-listing-body">
              {filteredScraps.length === 0 ? (
                <div className="no-scraps-notice">
                  No scraps matched your search filter.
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
                      <span className="orkut-link scrap-user-name">
                        {s.author}
                      </span>
                    </div>

                    <div className="scrap-content-col">
                      <div className="scrap-header-meta">
                        <span className="scrap-timestamp">{s.timeAgo}</span>
                        <div className="scrap-actions-group">
                          <span
                            className="orkut-link scrap-action-link"
                            onClick={() =>
                              setActiveReplyId(
                                activeReplyId === s.id ? null : s.id
                              )
                            }
                          >
                            reply
                          </span>
                          <span className="bullet-sep">&middot;</span>
                          <span
                            className="orkut-link scrap-action-link"
                            onClick={() => handleDelete(s.id)}
                          >
                            delete
                          </span>
                        </div>
                      </div>

                      <div className="scrap-message-body">
                        {s.isPrivate && <strong>🔒 Private: </strong>}
                        {s.message}
                      </div>

                      {/* Threaded Reply */}
                      {s.reply && (
                        <div className="scrap-threaded-reply">
                          <img
                            src={s.reply.avatar}
                            alt={s.reply.author}
                            className="reply-avatar-thumb"
                          />
                          <div className="reply-body-box">
                            <div className="reply-meta-line">
                              <span className="orkut-link author-name-link">
                                {s.reply.author}
                              </span>
                              <span className="reply-timestamp">
                                {s.reply.timeAgo}
                              </span>
                            </div>
                            <div className="reply-text-content">
                              {s.reply.message}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Inline Reply Composer */}
                      {activeReplyId === s.id && (
                        <div className="inline-reply-box">
                          <input
                            type="text"
                            placeholder="Type a reply to this scrap..."
                            value={replyInputs[s.id] || ''}
                            onChange={(e) =>
                              setReplyInputs({
                                ...replyInputs,
                                [s.id]: e.target.value
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSendReply(s.id);
                            }}
                            className="inline-reply-input"
                            autoFocus
                          />
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => handleSendReply(s.id)}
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

            <div className="card-footer pagination-footer">
              <span>page 1 of 1</span>
            </div>
          </div>
        </main>
      </div>

      <style>{`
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
