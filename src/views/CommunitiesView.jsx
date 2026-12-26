import React, { useState } from 'react';

export function CommunitiesView({
  communities,
  onToggleJoin,
  onNavigateTab
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCommDetail, setSelectedCommDetail] = useState(null);
  const [subTab, setSubTab] = useState('my'); // 'my' | 'popular'

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'food', label: 'Food & Drink' },
    { id: 'travel', label: 'Travel & Tourism' },
    { id: 'fitness', label: 'Fitness & Sports' },
    { id: 'photography', label: 'Photography & Arts' },
    { id: 'entertainment', label: 'Cinema & Entertainment' },
    { id: 'culture', label: 'Regional & Culture' }
  ];

  // Extended popular communities to browse
  const popularList = [
    ...communities,
    {
      id: 'c_pop_1',
      name: 'I Love 90s Nostalgia',
      category: 'entertainment',
      members: '892,104',
      icon: '📼',
      color: '#9b59b6',
      description: 'Cassette tapes, dial-up sounds, classic cartoons, and unforgettably pure memories.',
      joined: false,
      topics: [
        { title: 'What was your very first cassette tape?', replies: 1420 },
        { title: 'The sound of dial-up connecting at 2am', replies: 890 }
      ]
    },
    {
      id: 'c_pop_2',
      name: 'Coffee Snobs & Enthusiasts',
      category: 'food',
      members: '315,920',
      icon: '☕',
      color: '#795548',
      description: 'Chemex, AeroPress, espresso dialing, and seeking out the best local roasters.',
      joined: false,
      topics: [
        { title: 'Light roast Ethiopian natural recommendations', replies: 312 },
        { title: 'Grinder upgrade: Timemore vs Ode Gen 2', replies: 445 }
      ]
    },
    {
      id: 'c_pop_3',
      name: 'Solo Travelers Network',
      category: 'travel',
      members: '604,231',
      icon: '🎒',
      color: '#00bcd4',
      description: 'Hostel reviews, safety advice for solo trips, and spontaneous meetup plans worldwide.',
      joined: false,
      topics: [
        { title: 'First time solo traveling to Japan - tips?', replies: 780 },
        { title: 'Packing ultralight for 3 months in Europe', replies: 521 }
      ]
    }
  ];

  const displayedList = (subTab === 'my'
    ? popularList.filter((c) => c.joined)
    : popularList
  ).filter((c) => {
    const matchCat =
      activeCategory === 'all' ||
      c.category === activeCategory ||
      (activeCategory === 'food' && c.name.toLowerCase().includes('food')) ||
      (activeCategory === 'travel' && c.name.toLowerCase().includes('travel')) ||
      (activeCategory === 'fitness' && c.name.toLowerCase().includes('fitness')) ||
      (activeCategory === 'photography' && c.name.toLowerCase().includes('photography')) ||
      (activeCategory === 'entertainment' && c.name.toLowerCase().includes('bollywood'));

    const matchSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchCat && matchSearch;
  });

  return (
    <div className="orkut-communities-page">
      {/* Top Header & Breadcrumb */}
      <div className="communities-top-header">
        <div className="comm-breadcrumb">
          <span className="orkut-link" onClick={() => onNavigateTab('profile')}>
            Home
          </span>
          <span className="breadcrumb-arrow">&gt;</span>
          <span className="current-crumb">Communities</span>
        </div>

        <div className="header-search-wrap">
          <input
            type="text"
            placeholder="Search communities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="comm-search-input"
          />
          <button
            type="button"
            className="btn-primary"
            onClick={() => alert('Search updated')}
          >
            search
          </button>
        </div>
      </div>

      {/* Sub tabs (My Communities / Popular) */}
      <div className="comm-sub-nav-tabs">
        <button
          className={`comm-tab-btn ${subTab === 'my' ? 'active' : ''}`}
          onClick={() => {
            setSubTab('my');
            setSelectedCommDetail(null);
          }}
        >
          my communities ({popularList.filter((c) => c.joined).length})
        </button>
        <button
          className={`comm-tab-btn ${subTab === 'popular' ? 'active' : ''}`}
          onClick={() => {
            setSubTab('popular');
            setSelectedCommDetail(null);
          }}
        >
          explore all communities
        </button>
      </div>

      <div className="communities-grid-layout">
        {/* Left Column: Categories & Create Banner */}
        <aside className="comm-sidebar">
          <div className="orkut-card">
            <div className="card-header">
              <span className="card-title">Categories</span>
            </div>
            <div className="card-body categories-body">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className={`category-item-row ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <span className="cat-bullet">&raquo;</span>
                  <span className="cat-name">{cat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="orkut-card create-comm-card">
            <div className="card-header">
              <span className="card-title">+ Create Community</span>
            </div>
            <div className="card-body">
              <p className="create-pitch">
                Start a hub for your college, favorite band, or secret passion.
              </p>
              <button
                type="button"
                className="btn-primary create-comm-btn"
                onClick={() => {
                  const name = prompt('Enter a name for your new community:');
                  if (name) {
                    alert(`Congratulations! Community "${name}" created!`);
                  }
                }}
              >
                Create Community
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Area */}
        <main className="comm-main-view">
          {selectedCommDetail ? (
            /* Detailed Community Forum View */
            <div className="orkut-card community-detail-card">
              <div className="card-header detail-header">
                <span className="card-title">
                  <span className="back-link" onClick={() => setSelectedCommDetail(null)}>
                    &laquo; back to list
                  </span>
                  <span className="bullet-sep">&middot;</span>
                  {selectedCommDetail.name}
                </span>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onToggleJoin(selectedCommDetail.id)}
                >
                  {selectedCommDetail.joined ? 'Leave Community' : '+ Join Community'}
                </button>
              </div>

              <div className="card-body">
                <div className="comm-banner-row">
                  <div
                    className="comm-avatar-box-lg"
                    style={{ backgroundColor: selectedCommDetail.color }}
                  >
                    <span className="comm-avatar-emoji">{selectedCommDetail.icon}</span>
                  </div>
                  <div className="comm-headline-info">
                    <h2 className="detail-comm-title">{selectedCommDetail.name}</h2>
                    <p className="detail-comm-members">{selectedCommDetail.members} members</p>
                    <p className="detail-comm-desc">{selectedCommDetail.description}</p>
                  </div>
                </div>

                <div className="comm-forum-block">
                  <div className="forum-header-bar">
                    <span className="forum-title-label">Forum Discussions</span>
                    <button
                      type="button"
                      className="btn-subtle"
                      onClick={() => alert('New discussion topic composer')}
                    >
                      + New Topic
                    </button>
                  </div>

                  <table className="forum-threads-table">
                    <thead>
                      <tr>
                        <th>Topic</th>
                        <th>Started by</th>
                        <th>Replies</th>
                        <th>Latest</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <span className="orkut-link thread-title-link">
                            Favorite spots for weekend road trips?
                          </span>
                        </td>
                        <td>Anita Mehta</td>
                        <td>48</td>
                        <td>2 hours ago</td>
                      </tr>
                      <tr>
                        <td>
                          <span className="orkut-link thread-title-link">
                            Monthly community meetup & photo walk!
                          </span>
                        </td>
                        <td>Rohit Sharma</td>
                        <td>94</td>
                        <td>Yesterday</td>
                      </tr>
                      <tr>
                        <td>
                          <span className="orkut-link thread-title-link">
                            Introduce yourself to the group here!
                          </span>
                        </td>
                        <td>Divyaa Ravi</td>
                        <td>312</td>
                        <td>3 days ago</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* Communities List View */
            <div className="orkut-card comm-directory-card">
              <div className="card-header directory-header">
                <span className="card-title">
                  {subTab === 'my' ? 'My Communities' : 'Explore Communities'} ({displayedList.length})
                </span>
                <span className="showing-indicator">
                  Category: <strong>{categories.find((c) => c.id === activeCategory)?.label}</strong>
                </span>
              </div>

              <div className="card-body comm-directory-body">
                {displayedList.length === 0 ? (
                  <div className="empty-comm-notice">
                    No communities found matching this criteria. Try exploring all communities or searching for a different keyword.
                  </div>
                ) : (
                  <div className="comm-items-listing">
                    {displayedList.map((comm) => (
                      <div key={comm.id} className="comm-card-item">
                        <div
                          className="comm-badge-square"
                          style={{ backgroundColor: comm.color }}
                          onClick={() => setSelectedCommDetail(comm)}
                        >
                          <span className="badge-emoji">{comm.icon}</span>
                        </div>

                        <div className="comm-content-col">
                          <div className="comm-title-row">
                            <span
                              className="orkut-link comm-name-title"
                              onClick={() => setSelectedCommDetail(comm)}
                            >
                              {comm.name}
                            </span>
                            <span className="comm-members-count">
                              {comm.members} members
                            </span>
                          </div>

                          <p className="comm-desc-snippet">{comm.description}</p>

                          <div className="comm-item-footer">
                            <span
                              className="orkut-link view-forum-link"
                              onClick={() => setSelectedCommDetail(comm)}
                            >
                              visit community & forum &raquo;
                            </span>

                            <button
                              type="button"
                              className={`join-status-btn ${comm.joined ? 'is-joined' : ''}`}
                              onClick={() => onToggleJoin(comm.id)}
                            >
                              {comm.joined ? 'Joined' : '+ Join'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        .orkut-communities-page {
          width: 100%;
        }

        .communities-top-header {
          background: #ffffff;
          border: 1px solid #D8CBF0;
          border-radius: 4px;
          padding: 8px 12px;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .comm-breadcrumb {
          font-size: 13px;
          font-weight: bold;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .header-search-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .comm-search-input {
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 3px 8px;
          font-size: 11px;
          font-family: Arial, sans-serif;
          outline: none;
          width: 180px;
        }

        .comm-sub-nav-tabs {
          display: flex;
          gap: 4px;
          margin-bottom: 10px;
          border-bottom: 2px solid #6A42B8;
          padding-left: 6px;
        }

        .comm-tab-btn {
          background: #EAE2F8;
          border: 1px solid #D8CBF0;
          border-bottom: none;
          border-radius: 4px 4px 0 0;
          padding: 4px 12px;
          font-size: 11px;
          color: #6A42B8;
          font-weight: bold;
          cursor: pointer;
        }

        .comm-tab-btn.active {
          background: #6A42B8;
          color: #ffffff;
          border-color: #6A42B8;
        }

        .communities-grid-layout {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .comm-sidebar {
          width: 200px;
          flex-shrink: 0;
        }

        .categories-body {
          padding: 6px 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .category-item-row {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 3px 6px;
          border-radius: 2px;
          cursor: pointer;
          font-size: 11px;
          color: #6A42B8;
        }

        .category-item-row:hover {
          background: #F6F3FC;
          text-decoration: underline;
        }

        .category-item-row.active {
          background: #EAE2F8;
          font-weight: bold;
          color: #4B2C85;
        }

        .cat-bullet {
          color: #6A42B8;
        }

        .create-comm-card {
          margin-top: 10px;
        }

        .create-pitch {
          font-size: 11px;
          color: #666666;
          line-height: 1.35;
          margin-bottom: 8px;
        }

        .create-comm-btn {
          width: 100%;
          text-align: center;
        }

        .comm-main-view {
          flex: 1;
          min-width: 0;
        }

        .comm-directory-body {
          padding: 8px 10px;
        }

        .showing-indicator {
          font-size: 10.5px;
          color: #666666;
        }

        .comm-items-listing {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .comm-card-item {
          display: flex;
          gap: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid #D8CBF0;
        }

        .comm-card-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .comm-badge-square {
          width: 48px;
          height: 48px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .badge-emoji {
          font-size: 24px;
        }

        .comm-content-col {
          flex: 1;
        }

        .comm-title-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 3px;
        }

        .comm-name-title {
          font-weight: bold;
          font-size: 13px;
        }

        .comm-members-count {
          font-size: 10.5px;
          color: #777777;
        }

        .comm-desc-snippet {
          font-size: 11.5px;
          color: #333333;
          line-height: 1.35;
          margin-bottom: 6px;
        }

        .comm-item-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .view-forum-link {
          font-size: 11px;
        }

        .join-status-btn {
          background: #F6F3FC;
          color: #6A42B8;
          border: 1px solid #D8CBF0;
          border-radius: 3px;
          padding: 2px 8px;
          font-size: 11px;
          font-weight: bold;
          cursor: pointer;
        }

        .join-status-btn.is-joined {
          background: #e6f4ea;
          color: #137333;
          border-color: #a8dab5;
        }

        /* Community Detail View */
        .comm-banner-row {
          display: flex;
          gap: 14px;
          margin-bottom: 14px;
          border-bottom: 1px solid #D8CBF0;
          padding-bottom: 12px;
        }

        .comm-avatar-box-lg {
          width: 64px;
          height: 64px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .comm-avatar-emoji {
          font-size: 32px;
        }

        .detail-comm-title {
          font-size: 16px;
          color: #4B2C85;
          margin-bottom: 2px;
        }

        .detail-comm-members {
          font-size: 11px;
          color: #777777;
          margin-bottom: 6px;
        }

        .detail-comm-desc {
          font-size: 12px;
          color: #333333;
          line-height: 1.4;
        }

        .back-link {
          color: #6A42B8;
          cursor: pointer;
        }

        .back-link:hover {
          text-decoration: underline;
          color: #4B2C85;
        }

        .forum-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .forum-title-label {
          font-weight: bold;
          font-size: 12px;
          color: #4B2C85;
        }

        .forum-threads-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }

        .forum-threads-table th {
          background: #EAE2F8;
          border: 1px solid #D8CBF0;
          padding: 4px 8px;
          text-align: left;
          color: #4B2C85;
        }

        .forum-threads-table td {
          border: 1px solid #D8CBF0;
          padding: 6px 8px;
        }

        .thread-title-link {
          font-weight: bold;
        }

        .empty-comm-notice {
          padding: 20px;
          text-align: center;
          color: #777777;
          font-size: 11.5px;
        }
      `}</style>
    </div>
  );
}
