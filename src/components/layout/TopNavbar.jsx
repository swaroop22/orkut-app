import React, { useState } from 'react';

/**
 * TopNavbar Component
 * Enterprise header landmark with semantic navigation, accessible search,
 * and Orkiva purple brand tokens.
 */
export function TopNavbar({
  activeTab,
  setActiveTab,
  onSearch,
  currentUser = null,
  friendRequestCount = 0,
  onOpenAuthModal,
  onSignOut,
  searchPlaceholder = 'search orkiva'
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'profile', label: 'Profile' },
    { id: 'scrapbook', label: 'Scrapbook' },
    { id: 'friends', label: friendRequestCount > 0 ? `Friends (${friendRequestCount} new)` : 'Friends' },
    { id: 'communities', label: 'Communities' }
  ];

  return (
    <header className="orkut-top-bar" role="banner">
      <div className="orkut-header-content">
        {/* Left: Orkiva Logo & Identity */}
        <div
          className="orkiva-logo-area"
          onClick={() => setActiveTab('profile')}
          title="Orkiva — A new era of meaningful connections."
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('profile');
            }
          }}
          aria-label="Orkiva Home — Old Friends. New Connections."
        >
          <img
            src="/orkiva-logo.png"
            alt="Orkiva Logo"
            className="orkiva-logo-img"
            loading="eager"
          />
          <div className="orkiva-brand-info">
            <div className="orkiva-brand-headline">
              <span className="logo-orkiva">Orkiva</span>
              <span
                className="logo-beta-tag"
                title="A new era of meaningful connections."
                aria-label="Evolution: A new era of meaningful connections."
              >
                evolution
              </span>
            </div>
            <span className="logo-tagline">Old Friends. New Connections.</span>
          </div>
        </div>

        {/* Right: Purple Navigation and Search Bar */}
        <div className="orkut-purple-nav-strip">
          <nav className="orkut-nav-links" aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Auth Action Link */}
            {currentUser ? (
              <button
                type="button"
                className="nav-link-item auth-nav-btn"
                onClick={onSignOut}
                title="Sign out of Orkiva"
                style={{ background: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '2px', marginLeft: '4px' }}
              >
                Sign Out ({currentUser.name?.split(' ')[0] || 'User'})
              </button>
            ) : (
              <button
                type="button"
                className="nav-link-item auth-nav-btn"
                onClick={onOpenAuthModal}
                style={{ background: '#845EC2', border: '1px solid #9b72df', borderRadius: '2px', marginLeft: '4px', fontWeight: 'bold' }}
              >
                Sign In / Join
              </button>
            )}
          </nav>

          <form
            className="orkut-search-box"
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search friends and communities"
          >
            <input
              type="search"
              className="orkut-search-input"
              placeholder={searchPlaceholder}
              aria-label="Search Orkiva"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                // Trigger live search callback if provided
                if (onSearch) {
                  onSearch(e.target.value);
                }
              }}
            />
            <button
              type="submit"
              className="orkut-search-btn"
              aria-label="Submit search"
            >
              search
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .orkut-top-bar {
          background: #ffffff;
          padding: 8px 0 6px 0;
          border-bottom: 1px solid var(--color-border-card, #D8CBF0);
        }

        .orkut-header-content {
          max-width: 990px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 0 10px;
        }

        .orkiva-logo-area {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          user-select: none;
          flex-shrink: 0;
          text-decoration: none;
          transition: opacity 0.15s ease;
        }

        .orkiva-logo-area:hover {
          opacity: 0.92;
        }

        .orkiva-logo-img {
          height: 38px;
          width: auto;
          object-fit: contain;
          display: block;
        }

        .orkiva-brand-info {
          display: flex;
          flex-direction: column;
          line-height: 1;
        }

        .orkiva-brand-headline {
          display: flex;
          align-items: baseline;
          gap: 5px;
        }

        .logo-orkiva {
          font-family: "Trebuchet MS", Arial, sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: var(--color-brand-hover, #4B2C85);
          letter-spacing: -0.5px;
        }

        .logo-beta-tag {
          font-size: 9px;
          text-transform: uppercase;
          color: var(--color-brand-accent, #845EC2);
          font-weight: 700;
          letter-spacing: 0.5px;
          background: var(--color-surface-header, #EAE2F8);
          padding: 1px 4px;
          border-radius: 3px;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .logo-tagline {
          font-size: 10px;
          color: var(--color-brand-primary, #6A42B8);
          font-style: italic;
          letter-spacing: 0.1px;
          margin-top: 1px;
          font-weight: 600;
        }

        .orkut-purple-nav-strip {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--color-brand-primary, #6A42B8);
          padding: 3px 6px;
          border-radius: 3px;
          box-shadow: 0 1px 3px rgba(75, 44, 133, 0.2);
        }

        .orkut-nav-links {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .nav-link-item {
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 8px;
          cursor: pointer;
          border-radius: 2px;
          transition: background 0.12s ease;
        }

        .nav-link-item:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .nav-link-item.active {
          background: var(--color-brand-accent, #845EC2);
          font-weight: 700;
          border: 1px solid var(--color-brand-active-border, #9b72df);
        }

        .orkut-search-box {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .orkut-search-input {
          font-size: 11px;
          padding: 2px 6px;
          border: 1px solid var(--color-brand-hover, #4B2C85);
          border-radius: 2px;
          width: 140px;
          outline: none;
          background: #ffffff;
          color: #333333;
        }

        .orkut-search-input:focus {
          border-color: #ffffff;
          box-shadow: 0 0 0 1px #ffffff;
        }

        .orkut-search-btn {
          background: linear-gradient(to bottom, var(--color-brand-accent, #845EC2) 0%, var(--color-brand-primary, #6A42B8) 100%);
          border: 1px solid var(--color-brand-hover, #4B2C85);
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 2px;
          cursor: pointer;
          text-transform: lowercase;
        }

        .orkut-search-btn:hover {
          background: linear-gradient(to bottom, #946ed4 0%, #764cc7 100%);
        }

        @media (max-width: 640px) {
          .orkut-header-content {
            flex-direction: column;
            gap: 8px;
            align-items: stretch;
          }
          .orkut-purple-nav-strip {
            flex-direction: column;
            gap: 6px;
          }
          .orkut-nav-links {
            width: 100%;
            justify-content: space-around;
          }
          .orkut-search-box {
            width: 100%;
          }
          .orkut-search-input {
            flex: 1;
          }
        }
      `}</style>
    </header>
  );
}
