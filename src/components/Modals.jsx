import React, { useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  Heart,
  MessageSquare,
  Users,
  AlertTriangle,
  Upload,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '../utils/sound';
import { supabaseService } from '../services/supabaseService';

export function PhotoLightboxModal({
  photos,
  currentIndex,
  onClose,
  onNext,
  onPrev,
  soundEnabled
}) {
  const photo = photos[currentIndex];
  if (!photo) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="lightbox-content fade-in" onClick={(e) => e.stopPropagation()}>
        <button className="lightbox-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="lightbox-photo-area">
          <img src={photo.url} alt={photo.title} className="lightbox-img" />
          <button
            className="lightbox-nav-btn prev"
            onClick={(e) => {
              e.stopPropagation();
              if (soundEnabled) sound.playPop();
              onPrev();
            }}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            className="lightbox-nav-btn next"
            onClick={(e) => {
              e.stopPropagation();
              if (soundEnabled) sound.playPop();
              onNext();
            }}
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="lightbox-info-bar">
          <div className="lightbox-meta">
            <h3 className="lightbox-title">{photo.title}</h3>
            <p className="lightbox-caption">{photo.caption}</p>
          </div>
          <div className="lightbox-counter">
            Photo {currentIndex + 1} of {photos.length}
          </div>
        </div>
      </div>

      <style>{`
        .lightbox-content {
          background: #0f172a;
          border-radius: 8px;
          max-width: 760px;
          width: 95%;
          overflow: hidden;
          position: relative;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
          color: #ffffff;
        }

        .lightbox-close-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(0,0,0,0.6);
          color: #ffffff;
          border-radius: 50%;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }

        .lightbox-photo-area {
          position: relative;
          background: #000000;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 420px;
          max-height: 560px;
        }

        .lightbox-img {
          max-width: 100%;
          max-height: 540px;
          object-fit: contain;
        }

        .lightbox-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0,0,0,0.5);
          color: #ffffff;
          border-radius: 50%;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .lightbox-nav-btn:hover {
          background: rgba(0,0,0,0.8);
        }

        .lightbox-nav-btn.prev {
          left: 12px;
        }

        .lightbox-nav-btn.next {
          right: 12px;
        }

        .lightbox-info-bar {
          padding: 12px 16px;
          background: #1e293b;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .lightbox-title {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 2px;
        }

        .lightbox-caption {
          font-size: 12px;
          color: #94a3b8;
        }

        .lightbox-counter {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}

export function SendScrapModal({ recipient, onClose, onSubmitScrap, soundEnabled }) {
  const [scrapText, setScrapText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!scrapText.trim()) return;
    if (soundEnabled) sound.playScrapChime();
    try {
      confetti({
        particleCount: 35,
        spread: 50,
        origin: { y: 0.6 }
      });
    } catch {}
    onSubmitScrap(scrapText.trim());
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">✉️ Send a Scrap to {recipient.name}</div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body-form">
          <p className="modal-instruction">
            Scraps appear publicly on {recipient.name}&apos;s scrapbook.
          </p>
          <textarea
            rows={5}
            className="modal-textarea"
            placeholder="Write your scrap message here... (emojis, warmth, nostalgia welcome)"
            value={scrapText}
            onChange={(e) => setScrapText(e.target.value)}
            autoFocus
          />
          <div className="modal-actions-bar">
            <button type="button" className="btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pink">
              <Send size={13} /> Send Scrap
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modal-body-form {
          padding: 14px;
        }

        .modal-instruction {
          font-size: 12px;
          color: var(--orkut-text-muted);
          margin-bottom: 8px;
        }

        .modal-textarea {
          width: 100%;
          border: 1px solid var(--orkut-card-border);
          border-radius: 4px;
          padding: 10px;
          font-family: inherit;
          font-size: 13px;
          outline: none;
          resize: vertical;
          background: #ffffff;
        }

        .modal-actions-bar {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 12px;
        }
      `}</style>
    </div>
  );
}

export function SendMessageModal({ recipient, onClose, soundEnabled }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    if (soundEnabled) sound.playScrapChime();
    setSent(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">💬 Private Message to {recipient.name}</div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body-form">
          {sent ? (
            <div className="success-banner">
              <Check size={28} className="success-icon" />
              <h3>Message Delivered!</h3>
              <p>Your private letter was sent to {recipient.name}&apos;s inbox.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Subject:</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Hey Divyaa!"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message:</label>
                <textarea
                  rows={5}
                  className="modal-textarea"
                  placeholder="Type your private message..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-actions-bar">
                <button type="button" className="btn-subtle" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Send size={13} /> Send Message
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <style>{`
        .form-group {
          margin-bottom: 10px;
        }

        .form-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: var(--orkut-text-muted);
          margin-bottom: 4px;
        }

        .form-input {
          width: 100%;
          padding: 6px 8px;
          border: 1px solid var(--orkut-card-border);
          border-radius: 4px;
          font-size: 12px;
          outline: none;
        }

        .success-banner {
          text-align: center;
          padding: 24px 12px;
        }

        .success-icon {
          color: #10b981;
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
}

export function FriendsModal({ friends, onClose, onSelectFriend, soundEnabled }) {
  const [filter, setFilter] = useState('');

  const filtered = friends.filter((f) =>
    f.fullName.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">
            <Users size={15} /> All Friends ({friends.length + 118})
          </div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body-padded">
          <input
            type="text"
            placeholder="Search friends by name..."
            className="filter-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            autoFocus
          />

          <div className="friends-grid-modal">
            {filtered.map((friend) => (
              <div
                key={friend.id}
                className="friend-card-modal"
                onClick={() => {
                  if (soundEnabled) sound.playPop();
                  onSelectFriend(friend);
                  onClose();
                }}
              >
                <img
                  src={friend.avatar}
                  alt={friend.fullName}
                  className="friend-modal-avatar"
                />
                <div className="friend-modal-info">
                  <span className="orkut-link friend-modal-name">
                    {friend.fullName}
                  </span>
                  <span className="friend-modal-status">{friend.status}</span>
                  <span className="friend-modal-mutual">
                    {friend.mutualFriends} mutual friends
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .modal-body-padded {
          padding: 12px;
        }

        .filter-input {
          width: 100%;
          padding: 6px 10px;
          border: 1px solid var(--orkut-card-border);
          border-radius: 4px;
          font-size: 12px;
          margin-bottom: 12px;
          outline: none;
        }

        .friends-grid-modal {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          max-height: 380px;
          overflow-y: auto;
        }

        .friend-card-modal {
          display: flex;
          gap: 8px;
          align-items: center;
          padding: 6px;
          border: 1px solid var(--orkut-inner-border);
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .friend-card-modal:hover {
          background: var(--orkut-bg-accent);
        }

        .friend-modal-avatar {
          width: 44px;
          height: 44px;
          border-radius: 4px;
          object-fit: cover;
        }

        .friend-modal-info {
          display: flex;
          flex-direction: column;
          font-size: 11px;
        }

        .friend-modal-name {
          font-weight: 700;
          font-size: 12px;
        }

        .friend-modal-status {
          color: var(--orkut-text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 140px;
        }

        .friend-modal-mutual {
          color: var(--orkut-link);
          font-size: 10px;
        }
      `}</style>
    </div>
  );
}

export function CommunityModal({
  community,
  onClose,
  onToggleJoin,
  soundEnabled
}) {
  if (!community) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">
            <span>{community.icon}</span> {community.name}
          </div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body-padded">
          <div className="community-hero-row">
            <div
              className="community-badge-large"
              style={{ backgroundColor: community.color }}
            >
              <span>{community.icon}</span>
            </div>
            <div className="community-hero-info">
              <h2 className="comm-hero-name">{community.name}</h2>
              <p className="comm-hero-members">{community.members} members</p>
              <button
                className={`btn-primary ${community.joined ? 'joined-state' : ''}`}
                onClick={() => {
                  if (soundEnabled) sound.playPop();
                  onToggleJoin(community.id);
                }}
              >
                {community.joined ? 'Joined (Click to leave)' : '+ Join Community'}
              </button>
            </div>
          </div>

          <p className="community-desc-full">{community.description}</p>

          <div className="community-forum-preview">
            <h4 className="forum-heading">Recent Forum Topics</h4>
            <div className="topic-row">
              <span className="orkut-link">Best hidden food gems in the south?</span>
              <span className="topic-replies">34 replies</span>
            </div>
            <div className="topic-row">
              <span className="orkut-link">Must-try recipes for easy weekday meals</span>
              <span className="topic-replies">89 replies</span>
            </div>
            <div className="topic-row">
              <span className="orkut-link">Weekend street food meetup in Houston!</span>
              <span className="topic-replies">112 replies</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .community-hero-row {
          display: flex;
          gap: 14px;
          align-items: center;
          margin-bottom: 12px;
        }

        .community-badge-large {
          width: 56px;
          height: 56px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
        }

        .comm-hero-name {
          font-size: 16px;
          font-weight: 700;
          color: var(--orkut-blue-head-text);
        }

        .comm-hero-members {
          font-size: 11px;
          color: var(--orkut-text-muted);
          margin-bottom: 6px;
        }

        .community-desc-full {
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--orkut-text-primary);
          margin-bottom: 14px;
        }

        .community-forum-preview {
          background: var(--orkut-bg-accent);
          border-radius: 6px;
          border: 1px solid var(--orkut-inner-border);
          padding: 10px;
        }

        .forum-heading {
          font-size: 12px;
          font-weight: 700;
          color: var(--orkut-blue-head-text);
          margin-bottom: 8px;
        }

        .topic-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          font-size: 12px;
          border-bottom: 1px solid var(--orkut-inner-border);
        }

        .topic-row:last-child {
          border-bottom: none;
        }

        .topic-replies {
          font-size: 10.5px;
          color: var(--orkut-text-muted);
        }
      `}</style>
    </div>
  );
}

export function AddPhotoModal({ onClose, onAddPhoto, soundEnabled }) {
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoTitle, setPhotoTitle] = useState('');

  const presets = [
    {
      title: 'Road Trip Mountain Pass',
      url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Cafe Cozy Corner',
      url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Coastal Golden Hour',
      url: 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!photoUrl.trim()) return;
    if (soundEnabled) sound.playPop();
    onAddPhoto({
      id: 'p_' + Date.now(),
      url: photoUrl.trim(),
      title: photoTitle.trim() || 'New Memory',
      caption: 'Added to Divyaa\'s photo scrapbook.'
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">📎 Add a Photo to Album</div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body-form">
          <div className="form-group">
            <label className="form-label">Photo Title:</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Weekend getaway"
              value={photoTitle}
              onChange={(e) => setPhotoTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Image URL:</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://..."
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              autoFocus
            />
          </div>

          <p className="form-label">Or choose from sample memories:</p>
          <div className="presets-row">
            {presets.map((p) => (
              <div
                key={p.title}
                className="preset-thumb-card"
                onClick={() => {
                  setPhotoUrl(p.url);
                  setPhotoTitle(p.title);
                }}
              >
                <img src={p.url} alt={p.title} className="preset-thumb-img" />
                <span className="preset-thumb-title">{p.title}</span>
              </div>
            ))}
          </div>

          <div className="modal-actions-bar">
            <button type="button" className="btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Upload size={13} /> Add Photo
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .presets-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 12px;
        }

        .preset-thumb-card {
          border: 1px solid var(--orkut-inner-border);
          border-radius: 4px;
          padding: 4px;
          cursor: pointer;
          text-align: center;
          transition: border-color 0.15s ease;
        }

        .preset-thumb-card:hover {
          border-color: var(--orkut-link);
        }

        .preset-thumb-img {
          width: 100%;
          height: 60px;
          object-fit: cover;
          border-radius: 2px;
        }

        .preset-thumb-title {
          font-size: 10px;
          color: var(--orkut-text-muted);
          display: block;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </div>
  );
}

export function ReportAbuseModal({ onClose }) {
  const [reported, setReported] = useState(false);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="card-title">⚠️ Report Abuse / Policy Violation</div>
          <button className="card-action" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body-padded">
          {reported ? (
            <div className="success-banner">
              <Check size={28} className="success-icon" />
              <h3>Report Received</h3>
              <p>Our Community Moderation team will review this profile within 24 hours.</p>
            </div>
          ) : (
            <div>
              <p className="modal-instruction">
                Orkiva takes community safety seriously. Please select the issue you encountered:
              </p>
              <div className="abuse-reasons-list">
                <label className="reason-radio">
                  <input type="radio" name="abuse_reason" defaultChecked /> Fake account or impersonation
                </label>
                <label className="reason-radio">
                  <input type="radio" name="abuse_reason" /> Harassment or hate speech
                </label>
                <label className="reason-radio">
                  <input type="radio" name="abuse_reason" /> Spam, phishing or commercial solicitation
                </label>
                <label className="reason-radio">
                  <input type="radio" name="abuse_reason" /> Inappropriate content
                </label>
              </div>
              <div className="modal-actions-bar">
                <button type="button" className="btn-subtle" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setReported(true)}
                >
                  Submit Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .abuse-reasons-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin: 12px 0;
          font-size: 12px;
        }

        .reason-radio {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

/**
 * Retro-styled Auth Modal supporting Email/Password, Google OAuth, and Demo Login
 */
export function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await supabaseService.signInWithEmail(email, password);
        if (res.error) throw res.error;
        onSuccess && onSuccess(res.data?.user || { email, full_name: 'Orkiva Member' });
      } else {
        if (!fullName.trim() || !username.trim()) {
          setErrorMsg('Full name and username are required.');
          setLoading(false);
          return;
        }
        const res = await supabaseService.signUpWithEmail(email, password, fullName, username);
        if (res.error) throw res.error;
        onSuccess && onSuccess(res.data?.user || { email, full_name: fullName, username });
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      await supabaseService.signInWithGoogle();
    } catch (err) {
      setErrorMsg(err.message || 'Google OAuth failed.');
    }
  };

  const handleDemoLogin = () => {
    onSuccess && onSuccess({
      name: 'Divyaa Ravi',
      email: 'divyaa.ravi@orkiva.network',
      avatar: '/divyaa.jpg'
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-modal-box fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <span style={{ fontSize: '15px' }}>🔑</span>
            <span>{mode === 'login' ? 'Sign in to Orkiva' : 'Join Orkiva Today'}</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '16px 20px' }}>
          {errorMsg && (
            <div className="auth-error-alert" role="alert" style={{ background: '#fef2f2', border: '1px solid #fecdd3', color: '#991b1b', padding: '6px 10px', borderRadius: '3px', marginBottom: '12px', fontSize: '11px' }}>
              {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', borderBottom: '1px solid #D8CBF0', paddingBottom: '8px' }}>
            <button
              type="button"
              className={mode === 'login' ? 'btn-primary' : 'btn-subtle'}
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              style={{ flex: 1 }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'btn-primary' : 'btn-subtle'}
              onClick={() => { setMode('signup'); setErrorMsg(''); }}
              style={{ flex: 1 }}
            >
              Join Orkiva
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '3px' }}>Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Divyaa Ravi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="form-input"
                    style={{ width: '100%', padding: '5px 8px', fontSize: '11px' }}
                  />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '3px' }}>Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. divyaa"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="form-input"
                    style={{ width: '100%', padding: '5px 8px', fontSize: '11px' }}
                  />
                </div>
              </>
            )}

            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '3px' }}>Email Address *</label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                style={{ width: '100%', padding: '5px 8px', fontSize: '11px' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '3px' }}>Password *</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                style={{ width: '100%', padding: '5px 8px', fontSize: '11px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '7px' }}>
                {loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
              </button>

              <button
                type="button"
                onClick={handleGoogleAuth}
                className="btn-subtle"
                style={{ width: '100%', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <span>🌐</span> Continue with Google
              </button>

              <button
                type="button"
                onClick={handleDemoLogin}
                className="btn-subtle"
                style={{ width: '100%', padding: '6px', color: '#6A42B8', fontWeight: 'bold' }}
              >
                ✨ Demo Login as Divyaa Ravi
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * Onboarding / Edit Profile Modal
 * Allows updating demographics, tagline, center bio, and uploading avatar to Supabase storage.
 */
export function EditProfileModal({ profile, onClose, onSave }) {
  const [name, setName] = useState(profile?.name || '');
  const [tagline, setTagline] = useState(profile?.statusQuote || '');
  const [bio, setBio] = useState((profile?.aboutMe?.bio || []).join('\n\n'));
  const [gender, setGender] = useState(profile?.aboutMe?.gender || 'Female');
  const [birthday, setBirthday] = useState(profile?.aboutMe?.birthday || 'Dec 14');
  const [location, setLocation] = useState(profile?.aboutMe?.location || 'Houston, TX');
  const [relationshipStatus, setRelationshipStatus] = useState(profile?.aboutMe?.relationshipStatus || 'Single');
  const [interestedIn, setInterestedIn] = useState(profile?.aboutMe?.interestedIn || 'Friends');
  const [lookingFor, setLookingFor] = useState(profile?.aboutMe?.lookingFor || 'Friendship');
  const [interestsStr, setInterestsStr] = useState((profile?.interests || []).join(', '));
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar || '/divyaa.jpg');
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let finalAvatarUrl = avatarPreview;

      if (avatarFile) {
        const uploadedUrl = await supabaseService.uploadAvatar(profile.id || 'current_user', avatarFile);
        if (uploadedUrl) finalAvatarUrl = uploadedUrl;
      }

      const updatedProfile = {
        ...profile,
        name,
        avatar: finalAvatarUrl,
        statusQuote: tagline,
        interests: interestsStr.split(',').map((s) => s.trim()).filter(Boolean),
        aboutMe: {
          bio: bio.split('\n\n').filter(Boolean),
          gender,
          birthday,
          location,
          relationshipStatus,
          interestedIn,
          lookingFor
        }
      };

      onSave && onSave(updatedProfile);
      onClose();
    } catch (err) {
      console.error('Failed to save profile:', err);
      alert('Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <span>✏️</span>
            <span>Edit Profile &amp; Demographics</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', padding: '16px' }}>
            {/* Avatar Preview & Upload */}
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px', background: '#F6F3FC', padding: '10px', borderRadius: '4px', border: '1px solid #D8CBF0' }}>
              <img
                src={avatarPreview}
                alt="Avatar preview"
                style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #6A42B8' }}
              />
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '4px' }}>
                  Profile Picture (Supabase Storage)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ fontSize: '11px' }}
                />
              </div>
            </div>

            {/* Basic Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '4px 6px', fontSize: '11px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '4px 6px', fontSize: '11px' }}
                />
              </div>
            </div>

            {/* Tagline */}
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Tagline / Status Quote</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Grateful for good food, great people and big dreams ♥"
                className="form-input"
                style={{ width: '100%', padding: '4px 6px', fontSize: '11px' }}
              />
            </div>

            {/* Center Bio */}
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Bio (Paragraphs separated by blank line)</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="form-textarea"
                style={{ width: '100%', padding: '6px 8px', fontSize: '11px' }}
              />
            </div>

            {/* Demographics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Gender</label>
                <input
                  type="text"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '3px 6px', fontSize: '11px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Birthday</label>
                <input
                  type="text"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '3px 6px', fontSize: '11px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Relationship</label>
                <input
                  type="text"
                  value={relationshipStatus}
                  onChange={(e) => setRelationshipStatus(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '3px 6px', fontSize: '11px' }}
                />
              </div>
            </div>

            {/* Looking for & Interested in */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Interested in</label>
                <input
                  type="text"
                  value={interestedIn}
                  onChange={(e) => setInterestedIn(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '3px 6px', fontSize: '11px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Looking for</label>
                <input
                  type="text"
                  value={lookingFor}
                  onChange={(e) => setLookingFor(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', padding: '3px 6px', fontSize: '11px' }}
                />
              </div>
            </div>

            {/* Interests */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#4B2C85', marginBottom: '2px' }}>Interests (comma-separated)</label>
              <input
                type="text"
                value={interestsStr}
                onChange={(e) => setInterestsStr(e.target.value)}
                placeholder="Travel, Food, Fitness, Photography, Music"
                className="form-input"
                style={{ width: '100%', padding: '4px 6px', fontSize: '11px' }}
              />
            </div>
          </div>

          <div className="modal-actions-bar" style={{ padding: '10px 16px', background: '#F6F3FC', borderTop: '1px solid #D8CBF0', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type="button" className="btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Interactive Karma Rating Modal
 * Friends can rate Trusty 😊, Cool 🧊, and Sexy/Crush ♥ (1-3 scale)
 */
export function RateUserModal({ targetUser, initialKarma, onClose, onRate }) {
  const [trust, setTrust] = useState(initialKarma?.trusty || 3);
  const [cool, setCool] = useState(initialKarma?.cool || 3);
  const [crush, setCrush] = useState(initialKarma?.sexy || 3);
  const [submitting, setSubmitting] = useState(false);

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      onRate && onRate({ trusty: trust, cool, sexy: crush });
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      onClose();
    } catch {
      alert('Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" style={{ maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <span>⭐</span>
            <span>Rate {targetUser?.name || 'User'}</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleRateSubmit}>
          <div className="modal-body" style={{ padding: '16px' }}>
            <p style={{ fontSize: '11px', color: '#555555', marginBottom: '14px' }}>
              Leave an anonymous retro rating for <strong>{targetUser?.name || 'this friend'}</strong>. Ratings calculate into their public karma score!
            </p>

            {/* Trusty 😊 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#F6F3FC', borderRadius: '4px', border: '1px solid #D8CBF0', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4B2C85' }}>😊 Trusty:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTrust(val)}
                    style={{
                      background: trust >= val ? '#6A42B8' : '#ffffff',
                      color: trust >= val ? '#ffffff' : '#6A42B8',
                      border: '1px solid #6A42B8',
                      borderRadius: '3px',
                      padding: '2px 8px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {val} 😊
                  </button>
                ))}
              </div>
            </div>

            {/* Cool 🧊 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#F6F3FC', borderRadius: '4px', border: '1px solid #D8CBF0', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4B2C85' }}>🧊 Cool:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCool(val)}
                    style={{
                      background: cool >= val ? '#3b82f6' : '#ffffff',
                      color: cool >= val ? '#ffffff' : '#3b82f6',
                      border: '1px solid #3b82f6',
                      borderRadius: '3px',
                      padding: '2px 8px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {val} 🧊
                  </button>
                ))}
              </div>
            </div>

            {/* Crush ♥ */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#F6F3FC', borderRadius: '4px', border: '1px solid #D8CBF0', marginBottom: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4B2C85' }}>♥ Crush / Sexy:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCrush(val)}
                    style={{
                      background: crush >= val ? '#e11d48' : '#ffffff',
                      color: crush >= val ? '#ffffff' : '#e11d48',
                      border: '1px solid #e11d48',
                      borderRadius: '3px',
                      padding: '2px 8px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {val} ♥
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-actions-bar" style={{ padding: '8px 16px', background: '#F6F3FC', borderTop: '1px solid #D8CBF0', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type="button" className="btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
