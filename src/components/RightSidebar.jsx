import React from 'react';
import { Avatar } from './common/Avatar';
import { ContentCard } from './common/ContentCard';
import { CommunityItem } from './community/CommunityItem';

/**
 * RightSidebar Component
 * Semantic <aside> landmark for social sentiment reactions, communities,
 * affiliated groups, and connected networks.
 */
export function RightSidebar({
  reactions = [],
  communities = [],
  groups = [],
  onOpenAllReactions,
  onOpenCommunity,
  onToggleCommunityJoin
}) {
  return (
    <aside className="right-sidebar" aria-label="Social reactions and communities">
      {/* 1. Friends' Reactions Card */}
      <ContentCard
        id="reactions-section"
        title="Friends' Reactions"
        actionLabel={`see all (${reactions.length})`}
        onAction={onOpenAllReactions}
        bodyClassName="reactions-body"
      >
        <div className="reactions-entry-list" role="feed" aria-label="Recent reactions">
          {reactions.slice(0, 6).map((reaction) => (
            <div key={reaction.id} className="reaction-entry-row">
              <Avatar
                src={reaction.avatar}
                alt={reaction.author}
                size="sm"
                className="reaction-user-thumb"
              />
              <div className="reaction-text-col">
                <div className="reaction-name-line">
                  <span className="orkut-link author-name-link">
                    {reaction.author}
                  </span>
                </div>
                <div className="reaction-comment-content">{reaction.comment}</div>
                <time className="reaction-time-line">{reaction.timeAgo}</time>
              </div>

              <div className="reaction-symbol-col" aria-label={`Reaction type: ${reaction.type}`}>
                {reaction.type === 'heart' && (
                  <span className="reaction-badge-heart" aria-hidden="true">♥</span>
                )}
                {reaction.type === 'like' && (
                  <span className="reaction-badge-like" aria-hidden="true">👍</span>
                )}
                {reaction.type === 'smile' && (
                  <span className="reaction-badge-smile" aria-hidden="true">😊</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </ContentCard>

      {/* 2. Communities Card */}
      <ContentCard
        id="communities-section"
        title="Communities"
        count={communities.length}
        actionLabel="view all"
        onAction={() => communities.length > 0 && onOpenCommunity && onOpenCommunity(communities[0])}
        bodyClassName="communities-body"
      >
        <div className="communities-entry-list">
          {communities.slice(0, 5).map((comm) => (
            <CommunityItem
              key={comm.id}
              community={comm}
              onOpenCommunity={onOpenCommunity}
              onToggleJoin={onToggleCommunityJoin}
            />
          ))}
        </div>
      </ContentCard>

      {/* 3. Groups Card */}
      <ContentCard
        id="groups-section"
        title="Groups"
        count={groups.length}
        actionLabel="view all"
        onAction={() => alert(`Viewing all ${groups.length} groups`)}
        bodyClassName="groups-body"
      >
        <div className="groups-entry-list">
          {groups.slice(0, 5).map((grp) => (
            <div key={grp.id} className="group-row-item">
              <span className="group-badge-symbol" aria-hidden="true">{grp.icon}</span>
              <div className="group-meta-col">
                <span className="orkut-link group-name-link">
                  {grp.name}
                </span>
                <span className="group-count-text">
                  ({grp.members} members)
                </span>
              </div>
            </div>
          ))}
        </div>
      </ContentCard>

      {/* 4. Connected Networks Card */}
      <ContentCard
        id="networks-section"
        title="I'm also on"
        bodyClassName="also-on-body"
      >
        <div className="networks-row">
          <div className="network-badge-link">
            <span className="orkut-circle-purple" aria-hidden="true">&#9679;</span>
            <span className="orkut-name-bold">Orkiva</span>
          </div>

          <div className="network-badge-link">
            <span className="myspace-icon-blue" aria-hidden="true">👥</span>
            <span className="myspace-name-bold">MySpace</span>
          </div>
        </div>
        <div className="find-me-caption">
          <span className="orkut-link">Find me on other networks</span>
        </div>
      </ContentCard>

      <style>{`
        .reactions-body {
          padding: 8px 10px;
        }

        .reactions-entry-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .reaction-entry-row {
          display: flex;
          align-items: flex-start;
          gap: 6px;
        }

        .reaction-user-thumb {
          width: 32px !important;
          height: 32px !important;
          flex-shrink: 0;
        }

        .reaction-text-col {
          flex: 1;
          font-size: 11px;
          line-height: 1.3;
        }

        .author-name-link {
          font-weight: 700;
        }

        .reaction-comment-content {
          color: var(--color-text-primary, #333333);
        }

        .reaction-time-line {
          font-size: 10px;
          color: var(--color-text-muted, #777777);
          margin-top: 1px;
          display: block;
        }

        .reaction-symbol-col {
          font-size: 14px;
        }

        .reaction-badge-heart {
          color: #e11d48;
        }

        .reaction-badge-like {
          color: var(--color-brand-primary, #6A42B8);
        }

        .reaction-badge-smile {
          color: #f59e0b;
        }

        .communities-body,
        .groups-body {
          padding: 6px 8px;
        }

        .communities-entry-list,
        .groups-entry-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .group-row-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 3px 2px;
          font-size: 11px;
        }

        .group-badge-symbol {
          font-size: 13px;
          width: 20px;
          text-align: center;
        }

        .group-meta-col {
          display: flex;
          gap: 4px;
          align-items: baseline;
          flex: 1;
          overflow: hidden;
        }

        .group-name-link {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .group-count-text {
          color: var(--color-text-muted, #777777);
          font-size: 10px;
        }

        .also-on-body {
          padding: 8px 10px;
        }

        .networks-row {
          display: flex;
          gap: 12px;
          margin-bottom: 6px;
        }

        .network-badge-link {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          cursor: pointer;
        }

        .orkut-circle-purple {
          color: var(--color-brand-primary, #6A42B8);
          font-size: 14px;
        }

        .orkut-name-bold {
          font-weight: 700;
          color: var(--color-brand-primary, #6A42B8);
        }

        .myspace-icon-blue {
          font-size: 13px;
        }

        .myspace-name-bold {
          font-weight: 700;
          color: #1e40af;
        }

        .find-me-caption {
          font-size: 10px;
        }
      `}</style>
    </aside>
  );
}
