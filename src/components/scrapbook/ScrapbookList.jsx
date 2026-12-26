import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../common/Avatar';
import { ContentCard } from '../common/ContentCard';

/**
 * ScrapbookList Component
 * Modular scrap list with an interactive validated inline composer,
 * character count indicators, threaded replies, and deletion actions.
 */
export function ScrapbookList({
  scraps = [],
  onAddScrap,
  onDeleteScrap,
  onViewAll,
  currentUserId,
  status,
  userName
}) {
  const [showComposer, setShowComposer] = useState(false);
  const [scrapText, setScrapText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const canDelete = (scrap) => Boolean(currentUserId) && [scrap.senderId, scrap.receiverId].includes(currentUserId);

  const MAX_CHARS = 280;
  const remainingChars = MAX_CHARS - scrapText.length;

  const handlePostScrap = async (e) => {
    e.preventDefault();
    const trimmed = scrapText.trim();
    if (!trimmed) {
      setValidationError('Please enter a scrap message before submitting.');
      return;
    }
    if (trimmed.length < 2) {
      setValidationError('Scrap message must be at least 2 characters long.');
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      setValidationError(`Scrap message exceeds the maximum limit of ${MAX_CHARS} characters.`);
      return;
    }

    setIsSending(true);
    try {
      await onAddScrap(trimmed);
    } catch {
      setValidationError('Your scrap was not sent. Please try again.');
      return;
    } finally {
      setIsSending(false);
    }
    setScrapText('');
    setValidationError('');
    setShowComposer(false);
  };

  return (
    <ContentCard
      id="scraps-section"
      title="Scraps"
      titleIcon="📄"
      actionLabel="view all"
      onAction={onViewAll}
      bodyClassName="scraps-card-body"
    >
      {/* Inline Scrap Composer or Trigger */}
      {!currentUserId ? (
        <div className="post-scrap-teaser">
          <Link to="/auth" className="orkut-link">Sign in to post a scrap</Link>
        </div>
      ) : showComposer ? (
        <form
          onSubmit={handlePostScrap}
          className="quick-scrap-composer"
          aria-label={`Post a scrap for ${userName}`}
        >
          <div className="composer-textarea-wrap">
            <textarea
              rows={3}
              placeholder={`Write a scrap for ${userName}...`}
              value={scrapText}
              onChange={(e) => {
                setScrapText(e.target.value);
                if (validationError) setValidationError('');
              }}
              className="scrap-input-area form-textarea"
              maxLength={MAX_CHARS}
              autoFocus
              aria-label="Scrap message"
              aria-describedby="scrap-char-counter scrap-error-msg"
            />
          </div>

          <div className="scrap-composer-footer">
            <div className="scrap-counter-group">
              <span
                id="scrap-char-counter"
                className={`char-counter-text ${remainingChars < 20 ? 'warning' : ''}`}
              >
                {remainingChars} characters remaining
              </span>
              {validationError && (
                <span id="scrap-error-msg" className="scrap-validation-msg" role="alert">
                  {validationError}
                </span>
              )}
            </div>

            <div className="scrap-actions-buttons">
              <button
                type="button"
                className="btn-subtle"
                onClick={() => {
                  setShowComposer(false);
                  setScrapText('');
                  setValidationError('');
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={!scrapText.trim() || isSending}
              >
                {isSending ? 'Sending...' : 'Send Scrap'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="post-scrap-teaser">
          <button
            type="button"
            className="btn-subtle"
            onClick={() => setShowComposer(true)}
          >
            + Post a scrap for {userName}
          </button>
        </div>
      )}

      {/* Scraps Thread List */}
      {status ? (
        <p role="status">{status}</p>
      ) : scraps.length > 0 ? (
        <div className="scraps-thread-list" role="feed" aria-label="Scrapbook entries">
          {scraps.map((scrap) => (
            <article key={scrap.id} className="scrap-thread-item" aria-label={`Scrap from ${scrap.author}`}>
              <div className="scrap-author-row">
                <Avatar
                  src={scrap.avatar}
                  alt={scrap.author}
                  size="sm"
                  className="scrap-author-pic"
                />

              <div className="scrap-content-block">
                <div className="scrap-meta-header">
                  <Link to={`/profile/${scrap.username}`} className="orkut-link author-name-link">
                    {scrap.author}
                  </Link>
                  {scrap.isPrivate && <span> 🔒 Private</span>}
                </div>

                <p className="scrap-text-content">{scrap.message}</p>

                <div className="scrap-date-line">
                  <time className="time-text">{scrap.timeAgo}</time>
                  {canDelete(scrap) && (
                    <>
                      <span className="bullet-sep" aria-hidden="true"> &middot; </span>
                      <button
                        type="button"
                        className="orkut-link delete-scrap-link"
                        onClick={() => onDeleteScrap(scrap.id)}
                        aria-label={`Delete scrap from ${scrap.author}`}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>

                {/* Threaded Reply */}
                {scrap.replies?.map((reply) => (
                  <div key={reply.id} className="threaded-reply-box">
                    <Avatar
                      src={reply.avatar}
                      alt={reply.author}
                      size="xs"
                      className="reply-user-pic"
                    />
                    <div className="reply-content-block">
                      <div className="reply-text-line">
                        <Link to={`/profile/${reply.username}`} className="orkut-link author-name-link">
                          {reply.author}
                        </Link>{' '}
                        <span>{reply.message}</span>
                      </div>
                      <div className="reply-actions-line">
                        <time className="time-text">{reply.timeAgo}</time>
                        {canDelete(reply) && (
                          <>
                            <span className="bullet-sep" aria-hidden="true">&middot;</span>
                            <button
                              type="button"
                              className="orkut-link delete-scrap-link"
                              onClick={() => onDeleteScrap(reply.id)}
                              aria-label={`Delete reply from ${reply.author}`}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="scraps-empty-state" style={{ padding: '16px', textAlign: 'center', color: '#777777', fontSize: '11px', background: '#F6F3FC', borderRadius: '4px', border: '1px dashed #D8CBF0' }}>
          <span style={{ fontSize: '18px', display: 'block', marginBottom: '4px' }}>📄</span>
          No scraps yet.
        </div>
      )}

      <style>{`
        .scraps-card-body {
          padding: 8px 10px;
        }

        .post-scrap-teaser {
          margin-bottom: 10px;
        }

        .quick-scrap-composer {
          background: var(--color-surface-accent, #F6F3FC);
          border: 1px solid var(--color-border-card, #D8CBF0);
          border-radius: 4px;
          padding: 8px;
          margin-bottom: 12px;
        }

        .scrap-input-area {
          resize: vertical;
          min-height: 54px;
        }

        .scrap-composer-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 6px;
          gap: 8px;
          flex-wrap: wrap;
        }

        .scrap-counter-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .char-counter-text {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
        }

        .char-counter-text.warning {
          color: var(--color-status-error, #dc2626);
          font-weight: 700;
        }

        .scrap-validation-msg {
          color: var(--color-status-error, #dc2626);
          font-size: 10px;
        }

        .scrap-actions-buttons {
          display: flex;
          gap: 6px;
          margin-left: auto;
        }

        .scraps-thread-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .scrap-thread-item {
          padding-bottom: 10px;
          border-bottom: 1px solid var(--color-border-subtle, #E8DFF5);
        }

        .scrap-thread-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .scrap-author-row {
          display: flex;
          gap: 8px;
          align-items: flex-start;
        }

        .scrap-author-pic {
          width: 32px !important;
          height: 32px !important;
          flex-shrink: 0;
        }

        .scrap-content-block {
          flex: 1;
          min-width: 0;
        }

        .scrap-meta-header {
          font-size: 11px;
          margin-bottom: 2px;
        }

        .scrap-text-content {
          font-size: 11px;
          line-height: 1.4;
          color: var(--color-text-primary, #333333);
          margin-bottom: 3px;
          word-break: break-word;
        }

        .scrap-date-line {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
        }

        .threaded-reply-box {
          display: flex;
          gap: 6px;
          align-items: flex-start;
          background: var(--color-surface-accent, #F6F3FC);
          border: 1px solid var(--color-border-card, #D8CBF0);
          border-radius: 3px;
          padding: 6px 8px;
          margin-top: 6px;
        }

        .reply-user-pic {
          width: 22px !important;
          height: 22px !important;
          flex-shrink: 0;
        }

        .reply-content-block {
          flex: 1;
        }

        .reply-text-line {
          font-size: 11px;
          line-height: 1.35;
        }

        .reply-actions-line {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
          margin-top: 2px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .delete-scrap-link {
          background: transparent;
          border: none;
          font-size: 10px;
          cursor: pointer;
          padding: 0;
        }
      `}</style>
    </ContentCard>
  );
}
