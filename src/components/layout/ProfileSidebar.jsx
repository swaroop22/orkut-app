import React from 'react';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { ContentCard } from '../common/ContentCard';

// What the viewer can do, given how they are connected to this member
const FRIEND_ACTIONS = {
  none: [{ action: 'request', icon: '👤', label: 'add as friend' }],
  outgoing: [{ action: 'remove', icon: '⏳', label: 'cancel friend request' }],
  incoming: [
    { action: 'accept', icon: '✅', label: 'accept friend request' },
    { action: 'remove', icon: '✖️', label: 'decline friend request' }
  ],
  friends: [{ action: 'unfriend', icon: '👥', label: 'remove friend' }]
};

/**
 * ProfileSidebar Component
 * Semantic <aside> landmark for the left column containing user avatar,
 * karma ratings, direct social actions, demographics, interests, and photo grid.
 */
export function ProfileSidebar({
  profile,
  isOwnProfile = false,
  relationship,
  isFriendActionBusy = false,
  onFriendAction,
  onOpenEditProfile,
  onOpenRateModal,
  onOpenScrapModal,
  onOpenMessageModal,
  onOpenPhotoLightbox,
  onOpenAddPhoto,
  onReportAbuse
}) {
  const { name, avatar, statusQuote, karma, aboutMe, interests = [], photos = [], status = 'online' } = profile;

  return (
    <aside className="left-sidebar" aria-label="Profile Details and Actions">
      {/* 1. Main Profile Photo & Actions Card */}
      <section className="orkut-card profile-card" aria-label="Primary Profile Details">
        <div className="profile-img-container">
          <Avatar
            src={avatar}
            alt={name}
            size="xl"
            shape="square"
            className="profile-avatar-large"
            onClick={() => onOpenPhotoLightbox && onOpenPhotoLightbox(0)}
          />
        </div>

        <div className="profile-info-block">
          <h1 className="profile-user-name">{name}</h1>

          {/* Online status indicator */}
          <div className="profile-status-line">
            <span
              className={status === 'online' ? 'online-green-circle' : 'offline-gray-circle'}
              aria-hidden="true"
            />
            <span className="online-status-label">{status}</span>
          </div>

          {/* Karma Ratings (Interactive for friends to rate) */}
          {karma && (
            <div
              className="profile-karma-row clickable-karma"
              aria-label="Karma ratings - click to rate"
              title="Click to rate this profile! (Trusty 😊, Cool 🧊, Crush ♥)"
              onClick={() => onOpenRateModal && onOpenRateModal()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenRateModal && onOpenRateModal();
                }
              }}
            >
              <span className="karma-item" title={`Trusty: ${karma.trusty} of 3`}>
                <Badge variant="karma" label="Trusty" icon="😊" count={karma.trusty} />
              </span>
              <span className="karma-item" title={`Cool: ${karma.cool} of 3`}>
                <Badge variant="karma" label="Cool" icon="🧊" count={karma.cool} />
              </span>
              <span className="karma-item" title={`Sexy: ${karma.sexy} of 3`}>
                <Badge variant="karma" label="Sexy" icon="♥" count={karma.sexy} color="#e11d48" />
              </span>
              <span className="rate-hint-text" style={{ fontSize: '9px', color: '#6A42B8', marginLeft: 'auto', fontWeight: 'bold' }}>rate »</span>
            </div>
          )}

          {/* Status quote */}
          {statusQuote && (
            <blockquote className="profile-quote-line">
              &ldquo;{statusQuote}&rdquo;
            </blockquote>
          )}

          {/* Quick Action Links */}
          <nav className="profile-action-links" aria-label="Profile Actions">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  className="action-row edit-profile-action"
                  onClick={onOpenEditProfile}
                  aria-label="Edit Profile & Demographics"
                >
                  <span className="action-icon" aria-hidden="true">✏️</span>
                  <span className="orkut-link" style={{ fontWeight: 'bold' }}>edit my profile</span>
                </button>
                <button
                  type="button"
                  className="action-row"
                  onClick={onOpenAddPhoto}
                  aria-label="Upload or attach a photo"
                >
                  <span className="action-icon" aria-hidden="true">📎</span>
                  <span className="orkut-link">attach a photo</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="action-row"
                  onClick={onOpenRateModal}
                  aria-label="Rate this friend's karma"
                >
                  <span className="action-icon" aria-hidden="true">⭐</span>
                  <span className="orkut-link">rate this friend</span>
                </button>
                <button
                  type="button"
                  className="action-row"
                  onClick={onOpenScrapModal}
                  aria-label={`Send a scrap to ${name}`}
                >
                  <span className="action-icon" aria-hidden="true">✉</span>
                  <span className="orkut-link">send a scrap</span>
                </button>
                {(FRIEND_ACTIONS[relationship] || []).map(({ action, icon, label }) => (
                  <button
                    key={action}
                    type="button"
                    className="action-row"
                    onClick={() => onFriendAction(action)}
                    disabled={isFriendActionBusy}
                  >
                    <span className="action-icon" aria-hidden="true">{icon}</span>
                    <span className="orkut-link">{label}</span>
                  </button>
                ))}

                <button
                  type="button"
                  className="action-row"
                  onClick={onOpenMessageModal}
                  aria-label={`Send a direct message to ${name}`}
                >
                  <span className="action-icon" aria-hidden="true">💬</span>
                  <span className="orkut-link">send message</span>
                </button>
                <button
                  type="button"
                  className="action-row abuse-row"
                  onClick={onReportAbuse}
                  aria-label={`Report abuse regarding ${name}'s profile`}
                >
                  <span className="action-icon" aria-hidden="true">⚠️</span>
                  <span className="orkut-link abuse-link">report abuse</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </section>

      {/* 2. Demographics Card */}
      {aboutMe && (
        <ContentCard id="about-demographics" title="About me">
          <table className="about-me-table" aria-label="User Demographics">
            <tbody>
              {aboutMe.gender && (
                <tr>
                  <th scope="row" className="field-label">Gender:</th>
                  <td className="field-value">{aboutMe.gender}</td>
                </tr>
              )}
              {aboutMe.birthday && (
                <tr>
                  <th scope="row" className="field-label">Birthday:</th>
                  <td className="field-value">{aboutMe.birthday}</td>
                </tr>
              )}
              {aboutMe.location && (
                <tr>
                  <th scope="row" className="field-label">Location:</th>
                  <td className="field-value">{aboutMe.location}</td>
                </tr>
              )}
              {aboutMe.relationshipStatus && (
                <tr>
                  <th scope="row" className="field-label">Relationship:</th>
                  <td className="field-value">{aboutMe.relationshipStatus}</td>
                </tr>
              )}
              {aboutMe.interestedIn && (
                <tr>
                  <th scope="row" className="field-label">Interested in:</th>
                  <td className="field-value">{aboutMe.interestedIn}</td>
                </tr>
              )}
              {aboutMe.lookingFor && (
                <tr>
                  <th scope="row" className="field-label">Looking for:</th>
                  <td className="field-value">{aboutMe.lookingFor}</td>
                </tr>
              )}
            </tbody>
          </table>
        </ContentCard>
      )}

      {/* 3. Interests Card */}
      {interests && interests.length > 0 && (
        <ContentCard id="user-interests" title="My interests">
          <div className="interests-pill-wrap">
            {interests.map((interest, idx) => (
              <span key={interest} className="interest-item">
                <span className="orkut-link">{interest}</span>
                {idx < interests.length - 1 && <span className="pipe-sep" aria-hidden="true">|</span>}
              </span>
            ))}
          </div>
        </ContentCard>
      )}

      {/* 4. Photos Grid Card */}
      {photos && photos.length > 0 && (
        <ContentCard
          id="user-photos"
          title="My photos"
          count={photos.length}
          actionLabel="view all"
          onAction={() => onOpenPhotoLightbox && onOpenPhotoLightbox(0)}
        >
          <div className="photos-grid-2x3">
            {photos.slice(0, 6).map((photo, idx) => (
              <button
                key={photo.id || idx}
                type="button"
                className="photo-square-cell"
                onClick={() => onOpenPhotoLightbox && onOpenPhotoLightbox(idx)}
                aria-label={`Open photo: ${photo.title || `Photo ${idx + 1}`}`}
              >
                <img
                  src={photo.url}
                  alt={photo.title || 'User album photo'}
                  loading="lazy"
                  className="thumb-square-img"
                />
              </button>
            ))}
          </div>
        </ContentCard>
      )}

      <style>{`
        .profile-card {
          padding-bottom: 6px;
        }

        .profile-img-container {
          padding: 8px;
          display: flex;
          justify-content: center;
          background: #ffffff;
        }

        .profile-avatar-large {
          width: 140px !important;
          height: 140px !important;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .profile-info-block {
          padding: 0 10px 8px 10px;
        }

        .profile-user-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--color-brand-hover, #4B2C85);
          margin-bottom: 3px;
        }

        .profile-status-line {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 6px;
        }

        .online-green-circle {
          width: 8px;
          height: 8px;
          background: var(--color-status-online, #3bb344);
          border-radius: 9999px;
          display: inline-block;
        }

        .offline-gray-circle {
          width: 8px;
          height: 8px;
          background: #9ca3af;
          border-radius: 9999px;
          display: inline-block;
        }

        .online-status-label {
          color: var(--color-text-secondary, #555555);
          font-size: 11px;
        }

        .profile-karma-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          padding: 4px 6px;
          background: var(--color-surface-accent, #F6F3FC);
          border-radius: 3px;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .clickable-karma {
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }

        .clickable-karma:hover {
          background: #EAE2F8;
          border-color: #845EC2;
        }

        .profile-quote-line {
          font-size: 11px;
          font-style: italic;
          color: var(--color-text-secondary, #555555);
          margin-bottom: 10px;
          line-height: 1.35;
          word-break: break-word;
        }

        .profile-action-links {
          display: flex;
          flex-direction: column;
          gap: 4px;
          border-top: 1px solid var(--color-border-subtle, #E8DFF5);
          padding-top: 6px;
        }

        .action-row {
          display: flex;
          align-items: center;
          gap: 6px;
          background: transparent;
          border: none;
          padding: 3px 2px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          border-radius: 2px;
          width: 100%;
        }

        .action-row:hover .orkut-link {
          text-decoration: underline;
          color: var(--color-brand-hover, #4B2C85);
        }

        .action-icon {
          font-size: 12px;
          width: 16px;
          display: inline-flex;
          justify-content: center;
        }

        .abuse-row .abuse-link {
          color: #c0392b;
        }

        .abuse-row:hover .abuse-link {
          color: #962d22;
        }

        .about-me-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }

        .about-me-table th,
        .about-me-table td {
          padding: 2px 0;
          vertical-align: top;
          text-align: left;
        }

        .about-me-table .field-label {
          color: var(--color-text-secondary, #555555);
          width: 48%;
          font-weight: 600;
        }

        .about-me-table .field-value {
          color: var(--color-text-primary, #333333);
        }

        .interests-pill-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 4px 6px;
          font-size: 11px;
        }

        .interest-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .pipe-sep {
          color: var(--color-border-card, #D8CBF0);
        }

        .photos-grid-2x3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 5px;
        }

        .photo-square-cell {
          aspect-ratio: 1 / 1;
          border: 1px solid var(--color-border-card, #D8CBF0);
          background: #ffffff;
          cursor: pointer;
          padding: 0;
          overflow: hidden;
          border-radius: 2px;
          display: block;
        }

        .thumb-square-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.2s ease;
        }

        .photo-square-cell:hover .thumb-square-img {
          transform: scale(1.06);
        }
      `}</style>
    </aside>
  );
}
