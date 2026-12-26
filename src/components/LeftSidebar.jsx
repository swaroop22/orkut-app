import React from 'react';

export function LeftSidebar({
  profile,
  onOpenScrapModal,
  onOpenMessageModal,
  onOpenPhotoLightbox,
  onOpenAddPhoto,
  onReportAbuse
}) {
  return (
    <aside className="left-sidebar">
      {/* 1. Main Profile Photo & Actions Card */}
      <div className="orkut-card profile-card">
        <div className="profile-img-container">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="profile-avatar-img"
            onClick={() => onOpenPhotoLightbox(0)}
          />
        </div>

        <div className="profile-info-block">
          <h1 className="profile-user-name">{profile.name}</h1>

          <div className="profile-status-line">
            <span className="online-green-circle" />
            <span className="online-status-label">online</span>
          </div>

          <div className="profile-quote-line">
            &ldquo;{profile.statusQuote}&rdquo;
          </div>

          <div className="profile-action-links">
            <div className="action-row" onClick={onOpenScrapModal}>
              <span className="action-icon">✉</span>
              <span className="orkut-link">send a scrap</span>
            </div>

            <div
              className="action-row"
              onClick={() => alert('Friend request already accepted!')}
            >
              <span className="action-icon">👤</span>
              <span className="orkut-link">add as friend</span>
            </div>

            <div className="action-row" onClick={onOpenMessageModal}>
              <span className="action-icon">💬</span>
              <span className="orkut-link">send message</span>
            </div>

            <div className="action-row" onClick={onOpenAddPhoto}>
              <span className="action-icon">📎</span>
              <span className="orkut-link">attach a photo</span>
            </div>

            <div className="action-row abuse-row" onClick={onReportAbuse}>
              <span className="action-icon">⚠️</span>
              <span className="orkut-link abuse-link">report abuse</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. About Me Demographics Card */}
      <div className="orkut-card">
        <div className="card-header">
          <span className="card-title">About me</span>
        </div>
        <div className="card-body">
          <table className="about-me-table">
            <tbody>
              <tr>
                <td className="field-label">Gender:</td>
                <td className="field-value">{profile.aboutMe.gender}</td>
              </tr>
              <tr>
                <td className="field-label">Birthday:</td>
                <td className="field-value">{profile.aboutMe.birthday}</td>
              </tr>
              <tr>
                <td className="field-label">Location:</td>
                <td className="field-value">{profile.aboutMe.location}</td>
              </tr>
              <tr>
                <td className="field-label">Relationship Status:</td>
                <td className="field-value">{profile.aboutMe.relationshipStatus}</td>
              </tr>
              <tr>
                <td className="field-label">Interested in:</td>
                <td className="field-value">{profile.aboutMe.interestedIn}</td>
              </tr>
              <tr>
                <td className="field-label">Looking for:</td>
                <td className="field-value">{profile.aboutMe.lookingFor}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. My Interests Card */}
      <div className="orkut-card">
        <div className="card-header">
          <span className="card-title">My interests</span>
        </div>
        <div className="card-body interests-body">
          <div className="interests-row">
            <span className="orkut-link">Travel</span>
            <span className="pipe-sep">|</span>
            <span className="orkut-link">Food</span>
            <span className="pipe-sep">|</span>
            <span className="orkut-link">Fitness</span>
          </div>
          <div className="interests-row">
            <span className="orkut-link">Photography</span>
            <span className="pipe-sep">|</span>
            <span className="orkut-link">Music</span>
          </div>
          <div className="interests-row">
            <span className="orkut-link">Good conversations</span>
            <span className="pipe-sep">|</span>
            <span className="orkut-link">Family</span>
          </div>
        </div>
      </div>

      {/* 4. My Photos Card */}
      <div className="orkut-card">
        <div className="card-header">
          <span className="card-title">My photos (12)</span>
        </div>
        <div className="card-body photos-body">
          <div className="photos-grid-2x3">
            {profile.photos.map((p, idx) => (
              <div
                key={p.id}
                className="photo-square-cell"
                onClick={() => onOpenPhotoLightbox(idx)}
              >
                <img src={p.url} alt={p.title} className="thumb-square-img" />
              </div>
            ))}
          </div>
          <div className="photos-view-all">
            <span
              className="orkut-link view-all-link"
              onClick={() => onOpenPhotoLightbox(0)}
            >
              view all &raquo;
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .left-sidebar {
          width: 215px;
          flex-shrink: 0;
        }

        .profile-img-container {
          padding: 8px 8px 4px 8px;
        }

        .profile-avatar-img {
          width: 100%;
          height: 235px;
          object-fit: cover;
          object-position: top center;
          display: block;
          border: 1px solid #D8CBF0;
          cursor: pointer;
        }

        .profile-info-block {
          padding: 6px 10px 10px 10px;
        }

        .profile-user-name {
          font-size: 15px;
          font-weight: bold;
          color: #4B2C85;
          margin-bottom: 2px;
          line-height: 1.2;
        }

        .profile-status-line {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-bottom: 6px;
        }

        .online-green-circle {
          width: 7px;
          height: 7px;
          background-color: #3bb344;
          border-radius: 50%;
          display: inline-block;
        }

        .online-status-label {
          color: #555555;
          font-size: 11px;
        }

        .profile-quote-line {
          font-style: italic;
          color: #666666;
          font-size: 11px;
          line-height: 1.35;
          margin-bottom: 8px;
        }

        .profile-action-links {
          border-top: 1px solid #D8CBF0;
          padding-top: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .action-row {
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-size: 11px;
        }

        .action-icon {
          font-size: 12px;
          width: 14px;
          text-align: center;
        }

        .abuse-link {
          color: #6A42B8;
        }

        .about-me-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }

        .about-me-table td {
          padding: 2px 0;
          vertical-align: top;
        }

        .field-label {
          color: #222222;
          font-weight: bold;
          width: 105px;
        }

        .field-value {
          color: #333333;
        }

        .interests-body {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 11px;
        }

        .interests-row {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .pipe-sep {
          color: #888888;
        }

        .photos-body {
          padding: 8px;
        }

        .photos-grid-2x3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
        }

        .photo-square-cell {
          aspect-ratio: 1;
          overflow: hidden;
          cursor: pointer;
          border: 1px solid #D8CBF0;
        }

        .thumb-square-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .photos-view-all {
          margin-top: 6px;
        }

        .view-all-link {
          font-size: 11px;
        }
      `}</style>
    </aside>
  );
}
