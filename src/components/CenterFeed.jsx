import React from 'react';
import { ContentCard } from './common/ContentCard';
import { SkeletonFeedCard } from './common/SkeletonFeedCard';
import { FriendsGrid } from './feed/FriendsGrid';
import { ActivityFeedItem } from './feed/ActivityFeedItem';
import { ScrapbookList } from './scrapbook/ScrapbookList';

/**
 * CenterFeed Component
 * Semantic <main> center column container coordinating About Me narrative,
 * Friends Grid, Activity Feed, and Scrapbook.
 */
export function CenterFeed({
  profile,
  friends,
  friendsStatus,
  updates,
  scraps,
  isLoading = false,
  onSelectFriend,
  onOpenAllFriends,
  onOpenAllScraps,
  onToggleLikeUpdate,
  onAddComment,
  onAddScrap,
  onDeleteScrap,
  currentUserId,
  scrapStatus
}) {
  const bioParagraphs = profile?.aboutMe?.bio || [];

  return (
    <main className="center-feed" role="main" aria-label="Main Profile Feed">
      {/* 1. Bio Narrative Card */}
      <ContentCard
        id="about-me-narrative"
        title="Bio"
        bodyClassName="about-me-body"
      >
        {bioParagraphs.length > 0 ? (
          bioParagraphs.map((para, index) => (
            <p key={index} className="bio-para">
              {para}
            </p>
          ))
        ) : (
          <p className="bio-para">No bio information provided yet.</p>
        )}
      </ContentCard>

      {/* 2. My Friends Grid Card */}
      <FriendsGrid
        friends={friends}
        status={friendsStatus}
        maxDisplay={6}
        onSelectFriend={onSelectFriend}
        onViewAll={onOpenAllFriends}
      />

      {/* 3. Recent Updates Card with Skeleton Support */}
      {isLoading ? (
        <SkeletonFeedCard />
      ) : (
        <ContentCard
          id="recent-updates-card"
          title="Recent Updates"
          titleIcon="⚡"
          bodyClassName="updates-card-body"
        >
          <div className="updates-entries" role="feed" aria-label="Recent activity updates">
            {updates.map((update) => (
              <ActivityFeedItem
                key={update.id}
                post={update}
                onToggleLike={onToggleLikeUpdate}
                onAddComment={onAddComment}
              />
            ))}
          </div>

          <div className="view-more-line">
            <button
              type="button"
              className="orkut-link view-more-btn"
              onClick={() => alert('No more updates to display')}
              aria-label="View more updates"
            >
              view more updates &raquo;
            </button>
          </div>
        </ContentCard>
      )}

      {/* 4. Scraps Card */}
      <ScrapbookList
        scraps={scraps}
        userName={profile.name}
        currentUserId={currentUserId}
        status={scrapStatus}
        onAddScrap={onAddScrap}
        onDeleteScrap={onDeleteScrap}
        onViewAll={onOpenAllScraps}
      />

      <style>{`
        .center-feed {
          flex: 1;
          min-width: 0;
        }

        .about-me-body {
          font-size: 11px;
          line-height: 1.45;
          color: var(--color-text-primary, #333333);
        }

        .bio-para {
          margin-bottom: 8px;
        }

        .bio-para:last-child {
          margin-bottom: 0;
        }

        .updates-card-body {
          padding: 8px 10px;
        }

        .updates-entries {
          display: flex;
          flex-direction: column;
        }

        .view-more-line {
          text-align: right;
          margin-top: 8px;
          padding-top: 6px;
          border-top: 1px solid var(--color-border-subtle, #E8DFF5);
        }

        .view-more-btn {
          background: transparent;
          border: none;
          font-size: 11px;
          cursor: pointer;
        }
      `}</style>
    </main>
  );
}
