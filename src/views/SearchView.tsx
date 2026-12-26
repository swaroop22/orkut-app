import React from 'react';
import { ContentCard } from '../components/common/ContentCard';
import { Avatar } from '../components/common/Avatar';
import { CommunityItem } from '../components/community/CommunityItem';
import { Friend, Community } from '../types';

interface SearchViewProps {
  query: string;
  profiles: Friend[];
  communities: Community[];
  loading?: boolean;
  onSelectFriend: (friend: Friend) => void;
  onOpenCommunity: (comm: Community) => void;
  onToggleJoinCommunity: (commId: string) => void;
}

/**
 * SearchView Component
 * Dedicated search results view for profiles (by name, location, interests) and communities.
 */
export const SearchView: React.FC<SearchViewProps> = ({
  query,
  profiles = [],
  communities = [],
  loading = false,
  onSelectFriend,
  onOpenCommunity,
  onToggleJoinCommunity
}) => {
  return (
    <div className="search-view-container">
      {/* Search Header Banner */}
      <ContentCard
        title={`Search Results ${query ? `for "${query}"` : ''}`}
        titleIcon="🔍"
        count={profiles.length + communities.length}
      >
        <p style={{ fontSize: '11px', color: '#555555', marginBottom: '8px' }}>
          {query
            ? `Showing matching members, locations, interests, and communities for "${query}".`
            : 'Enter a keyword above to find friends, cities, passions, and clubs on Orkiva.'}
        </p>

        {loading && (
          <div style={{ padding: '16px', textAlign: 'center', color: '#6A42B8', fontWeight: 'bold' }}>
            Searching Orkiva network...
          </div>
        )}
      </ContentCard>

      <div className="search-results-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', marginTop: '10px' }}>
        {/* Members / Profiles Column */}
        <section aria-label="Matching Profiles">
          <ContentCard
            title="Matching Members"
            titleIcon="👤"
            count={profiles.length}
          >
            {profiles.length > 0 ? (
              <div className="search-profiles-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {profiles.map((friend) => (
                  <div
                    key={friend.id}
                    className="search-profile-card"
                    onClick={() => onSelectFriend(friend)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px',
                      background: '#F6F3FC',
                      border: '1px solid #D8CBF0',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Avatar
                      src={friend.avatar}
                      alt={friend.fullName || friend.name}
                      size="md"
                      shape="square"
                      online={friend.online}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span className="orkut-link" style={{ fontWeight: 'bold', fontSize: '12px' }}>
                          {friend.fullName || friend.name}
                        </span>
                        {friend.name && (
                          <span style={{ fontSize: '10px', color: '#777777' }}>@{friend.name}</span>
                        )}
                      </div>
                      <div style={{ fontSize: '10px', color: '#555555', marginTop: '2px' }}>
                        {friend.status || 'Orkiva Member'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ fontSize: '10px', padding: '3px 8px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectFriend(friend);
                      }}
                    >
                      View Profile »
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '14px', textAlign: 'center', color: '#777777', fontSize: '11px' }}>
                No members matched &ldquo;{query}&rdquo;. Try searching for &ldquo;Divyaa&rdquo; or &ldquo;Houston&rdquo;.
              </div>
            )}
          </ContentCard>
        </section>

        {/* Communities Column */}
        <section aria-label="Matching Communities">
          <ContentCard
            title="Matching Communities"
            titleIcon="👥"
            count={communities.length}
          >
            {communities.length > 0 ? (
              <div className="search-communities-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {communities.map((comm) => (
                  <CommunityItem
                    key={comm.id}
                    community={comm}
                    onOpenCommunity={onOpenCommunity}
                    onToggleJoin={onToggleJoinCommunity}
                  />
                ))}
              </div>
            ) : (
              <div style={{ padding: '14px', textAlign: 'center', color: '#777777', fontSize: '11px' }}>
                No communities matched &ldquo;{query}&rdquo;.
              </div>
            )}
          </ContentCard>
        </section>
      </div>

      <style>{`
        .search-profile-card:hover {
          background: #EFEAF9 !important;
          border-color: #845EC2 !important;
        }

        @media (max-width: 768px) {
          .search-results-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
