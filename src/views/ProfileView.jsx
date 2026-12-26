import React from 'react';
import { ProfileSidebar } from '../components/layout/ProfileSidebar';
import { CenterFeed } from '../components/CenterFeed';
import { RightSidebar } from '../components/RightSidebar';

/**
 * ProfileView
 * Top-level view composing the 3-column enterprise profile architecture:
 * Left ProfileSidebar, Center Feed, and Right Reactions & Communities.
 */
export function ProfileView({
  profile,
  isOwnProfile = false,
  relationship,
  isFriendActionBusy,
  onFriendAction,
  friendsStatus,
  friends,
  updates,
  scraps,
  reactions,
  communities,
  groups,
  isLoading = false,
  onOpenScrapModal,
  onOpenMessageModal,
  onOpenPhotoLightbox,
  onOpenAddPhoto,
  onOpenEditProfile,
  onOpenRateModal,
  onReportAbuse,
  onSelectFriend,
  onOpenAllFriends,
  onOpenAllScraps,
  onToggleLikeUpdate,
  onAddComment,
  onAddScrap,
  onDeleteScrap,
  onOpenAllReactions,
  onOpenCommunity,
  onToggleCommunityJoin,
  currentUserId,
  scrapStatus
}) {
  return (
    <div className="orkut-3-columns">
      {/* Left Column: Demographics & Actions */}
      <ProfileSidebar
        profile={profile}
        isOwnProfile={isOwnProfile}
        relationship={relationship}
        isFriendActionBusy={isFriendActionBusy}
        onFriendAction={onFriendAction}
        onOpenEditProfile={onOpenEditProfile}
        onOpenRateModal={onOpenRateModal}
        onOpenScrapModal={onOpenScrapModal}
        onOpenMessageModal={onOpenMessageModal}
        onOpenPhotoLightbox={onOpenPhotoLightbox}
        onOpenAddPhoto={onOpenAddPhoto}
        onReportAbuse={onReportAbuse}
      />

      {/* Center Column: Bio narrative, Friends grid, Feed, and Scraps */}
      <CenterFeed
        profile={profile}
        friends={friends}
        friendsStatus={friendsStatus}
        updates={updates}
        scraps={scraps}
        isLoading={isLoading}
        onSelectFriend={onSelectFriend}
        onOpenAllFriends={onOpenAllFriends}
        onOpenAllScraps={onOpenAllScraps}
        onToggleLikeUpdate={onToggleLikeUpdate}
        onAddComment={onAddComment}
        onAddScrap={onAddScrap}
        onDeleteScrap={onDeleteScrap}
        currentUserId={currentUserId}
        scrapStatus={scrapStatus}
      />

      {/* Right Column: Reactions, Communities, and Groups */}
      <RightSidebar
        reactions={reactions}
        communities={communities}
        groups={groups}
        onOpenAllReactions={onOpenAllReactions}
        onOpenCommunity={onOpenCommunity}
        onToggleCommunityJoin={onToggleCommunityJoin}
      />
    </div>
  );
}
