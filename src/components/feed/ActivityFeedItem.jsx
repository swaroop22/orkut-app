import React, { useState } from 'react';
import { Avatar } from '../common/Avatar';

/**
 * ActivityFeedItem Component
 * Semantic <article> representing a social activity entry with live like toggle,
 * counter feedback, expandable comments, and inline reply authoring.
 */
export function ActivityFeedItem({
  post,
  onToggleLike,
  onAddComment
}) {
  const [showComments, setShowComments] = useState(true);
  const [isComposing, setIsComposing] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [validationError, setValidationError] = useState('');

  const comments = post.comments || [];

  const handleCommentSubmit = (e) => {
    e?.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setValidationError('Comment cannot be empty.');
      return;
    }
    if (trimmed.length > 500) {
      setValidationError('Comment must be 500 characters or less.');
      return;
    }

    setValidationError('');
    onAddComment(post.id, trimmed);
    setCommentText('');
    setIsComposing(false);
  };

  return (
    <article
      className="activity-feed-item"
      aria-label={`Update by ${post.author}`}
    >
      <div className="activity-main-row">
        <Avatar
          src={post.authorAvatar || post.avatar}
          alt={post.author}
          size="sm"
          className="activity-user-pic"
        />

        <div className="activity-content-col">
          {/* Post Header & Action */}
          <div className="activity-title-line">
            <span className="orkut-link author-name-link">
              {post.author}
            </span>{' '}
            <span className="activity-action-text">{post.actionText || post.text}</span>
          </div>

          {/* Optional Post Photo */}
          {post.photoUrl && (
            <div className="activity-photo-preview">
              <img
                src={post.photoUrl}
                alt="Feed attachment"
                loading="lazy"
                className="activity-photo-img"
              />
            </div>
          )}

          {/* Timestamp & Interactive Social Actions */}
          <div className="activity-actions-bar">
            <time className="time-text">{post.timeAgo}</time>
            <span className="bullet-sep" aria-hidden="true">&middot;</span>

            <button
              type="button"
              className="orkut-action-link"
              onClick={() => setIsComposing((prev) => !prev)}
              aria-expanded={isComposing}
              aria-label={`Comment on ${post.author}'s update`}
            >
              Comment
            </button>

            <span className="bullet-sep" aria-hidden="true">&middot;</span>

            <button
              type="button"
              className={`orkut-action-link like-btn ${post.userLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(post.id)}
              aria-pressed={post.userLiked}
              aria-label={post.userLiked ? 'Unlike this update' : 'Like this update'}
            >
              {post.userLiked ? 'Unlike' : 'Like'}
              {post.likes > 0 && (
                <span className="like-counter-badge" aria-label={`${post.likes} likes`}>
                  {' '}({post.likes})
                </span>
              )}
            </button>
          </div>

          {/* Nested Comments Section */}
          {comments.length > 0 && (
            <section
              className="nested-comments-section"
              aria-label={`Comments on ${post.author}'s post`}
            >
              {comments.map((comment) => (
                <div key={comment.id} className="single-nested-comment">
                  <Avatar
                    src={comment.avatar}
                    alt={comment.author}
                    size="xs"
                    className="comment-user-pic"
                  />
                  <div className="comment-bubble">
                    <div className="comment-text-line">
                      <span className="orkut-link author-name-link">
                        {comment.author}
                      </span>{' '}
                      <span className="comment-body-text">{comment.text}</span>
                    </div>
                    <div className="comment-submeta-line">
                      <time className="time-text">{comment.timeAgo}</time>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Inline Comment Composer */}
          {isComposing && (
            <form
              className="inline-comment-composer"
              onSubmit={handleCommentSubmit}
              aria-label="Add a comment"
            >
              <div className="composer-input-row">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  className="inline-comment-field form-input"
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!commentText.trim()}
                >
                  Reply
                </button>
                <button
                  type="button"
                  className="btn-subtle"
                  onClick={() => {
                    setIsComposing(false);
                    setValidationError('');
                  }}
                >
                  Cancel
                </button>
              </div>

              {validationError && (
                <div className="comment-error-text" role="alert">
                  {validationError}
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      <style>{`
        .activity-feed-item {
          padding: 8px 0;
          border-bottom: 1px solid var(--color-border-subtle, #E8DFF5);
        }

        .activity-feed-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .activity-main-row {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .activity-user-pic {
          width: 36px !important;
          height: 36px !important;
          flex-shrink: 0;
        }

        .activity-content-col {
          flex: 1;
          min-width: 0;
        }

        .activity-title-line {
          font-size: 11px;
          line-height: 1.4;
          margin-bottom: 3px;
        }

        .author-name-link {
          font-weight: 700;
        }

        .activity-action-text {
          color: var(--color-text-primary, #333333);
        }

        .activity-photo-preview {
          margin: 6px 0;
          max-width: 240px;
          border: 1px solid var(--color-border-card, #D8CBF0);
          border-radius: 3px;
          overflow: hidden;
        }

        .activity-photo-img {
          width: 100%;
          height: auto;
          display: block;
        }

        .activity-actions-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          color: var(--color-text-muted, #777777);
          margin-top: 2px;
        }

        .bullet-sep {
          color: var(--color-border-card, #D8CBF0);
        }

        .orkut-action-link {
          background: transparent;
          border: none;
          padding: 0;
          font-family: inherit;
          font-size: 11px;
          color: var(--color-text-link, #6A42B8);
          cursor: pointer;
        }

        .orkut-action-link:hover {
          text-decoration: underline;
          color: var(--color-text-link-hover, #4B2C85);
        }

        .orkut-action-link.liked {
          font-weight: 700;
          color: var(--color-brand-hover, #4B2C85);
        }

        .nested-comments-section {
          background: var(--color-surface-accent, #F6F3FC);
          border-left: 2px solid var(--color-brand-accent, #845EC2);
          margin-top: 6px;
          padding: 6px 8px;
          border-radius: 0 4px 4px 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .single-nested-comment {
          display: flex;
          gap: 6px;
          align-items: flex-start;
        }

        .comment-user-pic {
          width: 24px !important;
          height: 24px !important;
          flex-shrink: 0;
        }

        .comment-bubble {
          flex: 1;
        }

        .comment-text-line {
          font-size: 11px;
          line-height: 1.35;
        }

        .comment-body-text {
          color: var(--color-text-primary, #333333);
        }

        .comment-submeta-line {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
          margin-top: 2px;
        }

        .inline-comment-composer {
          margin-top: 6px;
        }

        .composer-input-row {
          display: flex;
          gap: 6px;
          align-items: center;
        }

        .inline-comment-field {
          flex: 1;
          font-size: 11px;
          padding: 4px 8px;
        }

        .comment-error-text {
          color: var(--color-status-error, #dc2626);
          font-size: 10px;
          margin-top: 4px;
        }
      `}</style>
    </article>
  );
}
