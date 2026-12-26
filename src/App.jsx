import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { TopNavbar } from './components/layout/TopNavbar';
import { ProfileView } from './views/ProfileView';
import { ScrapbookView } from './views/ScrapbookView';
import { CommunitiesView } from './views/CommunitiesView';
import { FriendsView } from './views/FriendsView';
import { HomeView } from './views/HomeView';
import { SearchView } from './views/SearchView';
import { AuthPage } from './views/AuthPage';
import {
  PhotoLightboxModal,
  SendScrapModal,
  SendMessageModal,
  CommunityModal,
  AddPhotoModal,
  ReportAbuseModal,
  EditProfileModal,
  RateUserModal
} from './components/Modals';
import { isDemoMode, isSupabaseConfigured } from './lib/supabase';
import { useFriendships } from './hooks/useFriendships';
import { useScraps } from './hooks/useScraps';
import { supabaseService } from './services/supabaseService';
import { profileService } from './services/profileService';

export function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // Active user / session state
  const [currentUser, setCurrentUser] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  // Data states
  const [profile, setProfile] = useState(() => profileService.getProfile());
  const [updates, setUpdates] = useState(() => profileService.getFeedPosts());
  const [reactions, setReactions] = useState(() => profileService.getReactions());
  const [communities, setCommunities] = useState(() => profileService.getCommunities());
  const [groups, setGroups] = useState(() => profileService.getGroups());
  // Which username `profile` belongs to, and how loading it went
  const [profileLoad, setProfileLoad] = useState({ username: null, status: 'loading' });

  // Modals
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showScrapModal, setShowScrapModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [showAddPhotoModal, setShowAddPhotoModal] = useState(false);
  const [showReportAbuseModal, setShowReportAbuseModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);

  // Notifications & Search
  const [welcomeBanner, setWelcomeBanner] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ profiles: [], communities: [] });
  const [isSearching, setIsSearching] = useState(false);

  // Parse path to determine active tab and target username
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentSection = pathParts[0] || 'profile';
  const isOwnProfile = Boolean(currentUser) && currentUser.id === profile.id;

  // Derive activeTab
  const activeTab = ['home', 'profile', 'scrapbook', 'friends', 'communities', 'search', 'auth'].includes(currentSection)
    ? currentSection
    : 'profile';

  // Whose page this is. Without Supabase, the sample member stands in.
  const ownUsername = currentUser?.username || (isSupabaseConfigured() ? undefined : 'divyaa');
  const isMemberPage = ['home', 'profile', 'scrapbook', 'friends'].includes(activeTab);
  const targetUsername = (activeTab !== 'home' && pathParts[1]) || ownUsername;
  const profileStatus = profileLoad.username === targetUsername ? profileLoad.status : 'loading';

  const scrapbook = useScraps(
    isMemberPage && profileStatus === 'ready' ? profile.id : null,
    currentUser?.id
  );
  // The viewer's own connections decide what they can do; the page shows its owner's friends
  const myFriendships = useFriendships(currentUser?.id, currentUser?.id);
  const pageFriendships = useFriendships(
    isMemberPage && profileStatus === 'ready' ? profile.id : null,
    currentUser?.id
  );
  const friendsStatus = pageFriendships.error || (pageFriendships.isLoading ? 'Loading friends...' : '');
  const [isFriendActionBusy, setIsFriendActionBusy] = useState(false);

  const scrapStatus = scrapbook.error || (scrapbook.isLoading ? 'Loading scraps...' : '');

  // 1. Follow the Supabase session. Supabase also reports the existing session on load.
  const [authUser, setAuthUser] = useState(null);
  const [isSessionKnown, setIsSessionKnown] = useState(!isSupabaseConfigured());
  const authUserId = authUser?.id;

  useEffect(() => {
    const sub = supabaseService.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user || null);
      setIsSessionKnown(true);
      if (!session) setCurrentUser(null);
    });
    return () => sub.unsubscribe();
  }, []);

  // The profile row, not the sign-up form, has the final username.
  useEffect(() => {
    if (!authUserId) return undefined;
    let cancelled = false;
    supabaseService.getProfileById(authUserId).then((row) => {
      if (cancelled) return;
      if (!row) {
        setWelcomeBanner('You are signed in, but your profile could not be loaded. Please refresh the page.');
        return;
      }
      setCurrentUser({
        id: row.id,
        name: row.full_name,
        username: row.username,
        avatar: row.avatar_url || '/default-avatar.svg'
      });
      supabaseService.initPresence(row.id, row.username, setOnlineUserIds);
    });
    return () => {
      cancelled = true;
    };
  }, [authUserId]);

  // 2. Load the member whose page is open
  useEffect(() => {
    if (!isMemberPage || !targetUsername) return undefined;
    let cancelled = false;
    supabaseService.getProfileByUsername(targetUsername).then(
      (loadedProfile) => {
        if (cancelled) return;
        if (loadedProfile) setProfile(loadedProfile);
        setProfileLoad({ username: targetUsername, status: loadedProfile ? 'ready' : 'missing' });
      },
      () => {
        if (!cancelled) setProfileLoad({ username: targetUsername, status: 'error' });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [targetUsername, isMemberPage]);

  // 3. Search Handler
  const latestSearch = useRef('');
  const handleSearch = useCallback(async (term) => {
    setSearchQuery(term);
    latestSearch.current = term;
    if (!term || !term.trim()) return;

    setIsSearching(true);
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
    const results = await supabaseService.search(term.trim());
    if (latestSearch.current !== term) return; // a newer search has started
    setSearchResults(results);
    setIsSearching(false);
  }, [navigate]);

  // Read search query from URL if visiting /search?q=...
  useEffect(() => {
    if (location.pathname === '/search') {
      const params = new URLSearchParams(location.search);
      const q = params.get('q');
      if (q && q !== searchQuery) {
        setSearchQuery(q);
        setIsSearching(true);
        supabaseService.search(q).then((results) => {
          setSearchResults(results);
          setIsSearching(false);
        });
      }
    }
  }, [location.pathname, location.search, searchQuery]);

  // Navigation tab handler
  const handleTabChange = (tabId) => {
    if (tabId === 'auth') {
      navigate('/auth');
      return;
    }
    if (tabId === 'home') navigate('/home');
    else if (tabId === 'profile') navigate(targetUsername ? `/profile/${targetUsername}` : '/profile');
    else if (tabId === 'scrapbook') navigate(targetUsername ? `/scrapbook/${targetUsername}` : '/scrapbook');
    else if (tabId === 'friends') navigate(targetUsername ? `/friends/${targetUsername}` : '/friends');
    else if (tabId === 'communities') navigate('/communities');
    else navigate(`/${tabId}`);
  };

  // The main menu always opens the signed-in member's own pages
  const handleMenuChange = (tabId) => {
    if (currentUser && ['profile', 'scrapbook', 'friends'].includes(tabId)) {
      navigate(`/${tabId}/${currentUser.username}`);
    } else {
      handleTabChange(tabId);
    }
  };

  // Select friend navigation
  const handleSelectFriend = (friend) => {
    const username = friend.name || friend.fullName.toLowerCase().replace(/\s+/g, '');
    navigate(`/profile/${username}`);
  };

  // Interactions: Like Update
  const handleToggleLikeUpdate = async (updateId) => {
    const updated = updates.map((u) => {
      if (u.id === updateId) {
        const nextLiked = !u.userLiked;
        return {
          ...u,
          userLiked: nextLiked,
          likes: nextLiked ? u.likes + 1 : Math.max(0, u.likes - 1)
        };
      }
      return u;
    });
    setUpdates(updated);
    if (currentUser) {
      const target = updates.find((x) => x.id === updateId);
      await supabaseService.toggleUpdateLike(updateId, currentUser.id, target?.userLiked || false);
    }
  };

  // Interactions: Comment on Update
  const handleAddComment = async (updateId, commentText) => {
    const newComment = {
      id: `c_${Date.now()}`,
      author: currentUser?.name || 'You',
      avatar: profile.avatar,
      text: commentText,
      timeAgo: 'Just now'
    };

    setUpdates((prev) =>
      prev.map((u) =>
        u.id === updateId
          ? { ...u, comments: [...(u.comments || []), newComment] }
          : u
      )
    );

    if (currentUser) {
      await supabaseService.addUpdateComment(updateId, currentUser.id, commentText);
    }
  };

  // Interactions: Friend requests
  const runFriendAction = async (action) => {
    if (isFriendActionBusy) return;
    setIsFriendActionBusy(true);
    try {
      await action();
    } catch {
      alert('That did not work. Please try again.');
    } finally {
      setIsFriendActionBusy(false);
      myFriendships.reload();
      pageFriendships.reload();
    }
  };

  const handleRemoveFriendship = (friend, isFriend = false) => {
    if (isFriend && !window.confirm(`Remove ${friend.fullName} from your friends?`)) return;
    runFriendAction(() => supabaseService.removeFriendship(friend.friendshipId));
  };

  const isThisProfile = (f) => f.id === profile.id;
  let relationship = 'none';
  if (currentUser && myFriendships.isLoading) relationship = 'loading';
  else if (myFriendships.error) relationship = 'unknown';
  else if (myFriendships.friends.some(isThisProfile)) relationship = 'friends';
  else if (myFriendships.incoming.some(isThisProfile)) relationship = 'incoming';
  else if (myFriendships.outgoing.some(isThisProfile)) relationship = 'outgoing';

  const handleFriendAction = (action) => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    if (action === 'request') {
      runFriendAction(() => supabaseService.sendFriendRequest(currentUser.id, profile.id));
      return;
    }
    const friend = myFriendships[relationship].find(isThisProfile);
    if (action === 'accept') runFriendAction(() => supabaseService.acceptFriendRequest(friend.friendshipId));
    else handleRemoveFriendship(friend, action === 'unfriend');
  };

  // Interactions: Delete Scrap
  const handleDeleteScrap = async (scrapId) => {
    if (!window.confirm('Delete this scrap and any replies to it? This cannot be undone.')) return;
    try {
      await scrapbook.deleteScrap(scrapId);
    } catch {
      alert('The scrap could not be deleted. Please try again.');
    }
  };

  // Interactions: Toggle Join Community
  const handleToggleJoinCommunity = async (communityId) => {
    const targetComm = communities.find((c) => c.id === communityId);
    const nextJoined = !targetComm?.joined;

    setCommunities((prev) =>
      prev.map((c) =>
        c.id === communityId
          ? {
              ...c,
              joined: nextJoined,
              members: nextJoined ? c.members + 1 : Math.max(0, c.members - 1)
            }
          : c
      )
    );

    if (currentUser) {
      await supabaseService.toggleCommunityMembership(communityId, currentUser.id, !nextJoined);
    }
  };

  // Interactions: Rate User Karma
  const handleRateUser = async (newKarma) => {
    setProfile((prev) => ({
      ...prev,
      karma: newKarma
    }));

    if (currentUser && profile.id) {
      await supabaseService.rateUser(
        currentUser.id,
        profile.id,
        newKarma.trusty,
        newKarma.cool,
        newKarma.sexy
      );
    }

    setWelcomeBanner(`Thank you for rating ${profile.name}! Rating recorded.`);
    setTimeout(() => setWelcomeBanner(null), 4000);
  };

  // Profile Save from Edit Profile Modal
  const handleSaveProfile = async (updatedData) => {
    if (!isOwnProfile) throw new Error('You can only edit your own profile.');

    const { error } = await supabaseService.updateProfile(currentUser.id, {
      full_name: updatedData.name,
      tagline: updatedData.statusQuote,
      bio: (updatedData.aboutMe?.bio || []).join('\n\n'),
      avatar_url: updatedData.avatar,
      gender: updatedData.aboutMe?.gender,
      birthday: updatedData.aboutMe?.birthday,
      location: updatedData.aboutMe?.location,
      relationship_status: updatedData.aboutMe?.relationshipStatus,
      interested_in: updatedData.aboutMe?.interestedIn,
      looking_for: updatedData.aboutMe?.lookingFor,
      interests: updatedData.interests
    });
    if (error) throw error;

    setProfile((prev) => ({ ...prev, ...updatedData }));
    setCurrentUser((prev) => ({ ...prev, name: updatedData.name, avatar: updatedData.avatar }));
    setWelcomeBanner('Your profile demographics, bio, and avatar were updated successfully!');
    setTimeout(() => setWelcomeBanner(null), 5000);
  };

  // If user navigated directly to /auth full page
  if (location.pathname === '/auth') {
    const isPasswordReset = new URLSearchParams(location.search).get('mode') === 'reset';

    // A reset link signs the member in, so that page must stay reachable.
    if (authUser && !isPasswordReset) return <Navigate to="/profile" replace />;

    return (
      <AuthPage
        initialMode={isPasswordReset ? 'reset' : 'login'}
        onAuthenticated={(message) => {
          navigate('/profile');
          setWelcomeBanner(message);
          setTimeout(() => setWelcomeBanner(null), 5000);
        }}
        onDemoLogin={isDemoMode ? () => {
          setCurrentUser({ id: 'divyaa', name: 'Divyaa Ravi', username: 'divyaa', avatar: '/default-avatar.svg' });
          navigate('/profile/divyaa');
        } : undefined}
        onNavigateHome={() => navigate('/profile')}
      />
    );
  }

  // A member page without a member: visitors sign in first
  if (isMemberPage && !targetUsername && isSessionKnown && !authUser) return <Navigate to="/auth" replace />;

  const pageMessage = isMemberPage && {
    loading: 'Loading...',
    missing: `There is no member called "${targetUsername}".`,
    error: 'This page could not be loaded. Please refresh to try again.'
  }[profileStatus];
  const shownProfile = onlineUserIds.includes(profile.id) ? { ...profile, status: 'online' } : profile;

  return (
    <div className="orkut-page-container">
      {/* Top Navbar */}
      <TopNavbar
        activeTab={activeTab}
        setActiveTab={handleMenuChange}
        onSearch={handleSearch}
        currentUser={currentUser}
        friendRequestCount={currentUser ? myFriendships.incoming.length : 0}
        onOpenAuthModal={() => navigate('/auth')}
        onSignOut={async () => {
          await supabaseService.signOut();
          setAuthUser(null);
          setCurrentUser(null);
          setWelcomeBanner('You have been signed out.');
          setTimeout(() => setWelcomeBanner(null), 4000);
        }}
      />

      {/* Main Container */}
      <main className="orkut-main-body">
        {/* Welcome / Status Banner */}
        {welcomeBanner && (
          <div className="welcome-login-banner" role="status">
            <span className="banner-icon-pill" aria-hidden="true">✓</span>
            <span className="banner-text-content">{welcomeBanner}</span>
            <button
              type="button"
              className="banner-close-btn"
              onClick={() => setWelcomeBanner(null)}
              aria-label="Dismiss banner"
            >
              ✕
            </button>
          </div>
        )}

        {pageMessage && (
          <div className="orkut-card">
            <div className="card-body" role="status">{pageMessage}</div>
          </div>
        )}

        {/* 1. Profile Page */}
        {!pageMessage && activeTab === 'profile' && (
          <ProfileView
            key={profile.id}
            profile={shownProfile}
            isOwnProfile={isOwnProfile}
            currentUserId={currentUser?.id}
            scrapStatus={scrapStatus}
            relationship={relationship}
            isFriendActionBusy={isFriendActionBusy}
            onFriendAction={handleFriendAction}
            friends={pageFriendships.friends}
            friendsStatus={friendsStatus}
            updates={updates}
            scraps={scrapbook.scraps.slice(0, 5)}
            reactions={reactions}
            communities={communities}
            groups={groups}
            onOpenScrapModal={() => (currentUser ? setShowScrapModal(true) : navigate('/auth'))}
            onOpenMessageModal={() => {
              setMessageRecipient(profile);
              setShowMessageModal(true);
            }}
            onOpenPhotoLightbox={(idx) => setLightboxIndex(idx)}
            onOpenAddPhoto={() => setShowAddPhotoModal(true)}
            onOpenEditProfile={() => setShowEditProfileModal(true)}
            onOpenRateModal={() => !isOwnProfile && setShowRateModal(true)}
            onReportAbuse={() => setShowReportAbuseModal(true)}
            onSelectFriend={handleSelectFriend}
            onOpenAllFriends={() => navigate(targetUsername ? `/friends/${targetUsername}` : '/friends')}
            onOpenAllScraps={() => navigate(targetUsername ? `/scrapbook/${targetUsername}` : '/scrapbook')}
            onToggleLikeUpdate={handleToggleLikeUpdate}
            onAddComment={handleAddComment}
            onAddScrap={scrapbook.addScrap}
            onDeleteScrap={handleDeleteScrap}
            onOpenAllReactions={() => alert('Showing all reactions')}
            onOpenCommunity={(c) => {
              setSelectedCommunity(c);
              navigate('/communities');
            }}
            onToggleCommunityJoin={handleToggleJoinCommunity}
          />
        )}

        {/* 2. Dedicated Scrapbook Page */}
        {!pageMessage && activeTab === 'scrapbook' && (
          <ScrapbookView
            key={profile.id}
            profile={profile}
            currentUserId={currentUser?.id}
            scraps={scrapbook.scraps}
            total={scrapbook.total}
            status={scrapStatus}
            hasMore={scrapbook.hasMore}
            onLoadOlder={scrapbook.loadOlder}
            onAddScrap={scrapbook.addScrap}
            onReply={scrapbook.replyToScrap}
            onDeleteScrap={handleDeleteScrap}
            onNavigateTab={handleTabChange}
          />
        )}

        {/* 3. Dedicated Communities Page */}
        {activeTab === 'communities' && (
          <CommunitiesView
            communities={communities}
            onToggleJoin={handleToggleJoinCommunity}
            onNavigateTab={handleTabChange}
          />
        )}

        {/* 4. Dedicated Friends Page */}
        {!pageMessage && activeTab === 'friends' && (
          <FriendsView
            key={profile.id}
            friends={pageFriendships.friends}
            incoming={pageFriendships.incoming}
            outgoing={pageFriendships.outgoing}
            profile={profile}
            isOwnProfile={isOwnProfile}
            status={friendsStatus}
            isBusy={isFriendActionBusy}
            onAccept={(f) => runFriendAction(() => supabaseService.acceptFriendRequest(f.friendshipId))}
            onRemove={handleRemoveFriendship}
            onNavigateTab={handleTabChange}
          />
        )}

        {/* 5. Dedicated Home Page */}
        {!pageMessage && activeTab === 'home' && (
          <HomeView
            profile={profile}
            friends={pageFriendships.friends}
            updates={updates}
            scrapCount={scrapbook.total}
            communities={communities}
            onNavigateTab={handleTabChange}
          />
        )}

        {/* 6. Dedicated Search Results Page */}
        {activeTab === 'search' && (
          <SearchView
            query={searchQuery}
            profiles={searchResults.profiles}
            communities={searchResults.communities}
            loading={isSearching}
            onSelectFriend={handleSelectFriend}
            onOpenCommunity={(c) => {
              setSelectedCommunity(c);
              navigate('/communities');
            }}
            onToggleJoinCommunity={handleToggleJoinCommunity}
          />
        )}
      </main>

      {/* Orkiva Brand Footer */}
      <footer className="orkiva-footer" role="contentinfo">
        <div className="orkiva-footer-content">
          <div className="orkiva-footer-top">
            <div className="orkiva-footer-brand">
              <img src="/orkiva-logo.png" alt="Orkiva Logo" className="footer-logo-img" loading="lazy" />
              <div className="footer-brand-text">
                <span className="footer-brand-title">Orkiva</span>
                <span className="footer-tagline">&ldquo;Old Friends. New Connections.&rdquo;</span>
              </div>
            </div>
            <div className="footer-evolution-badge">
              A new era of meaningful connections.
            </div>
          </div>
          <div className="footer-bottom-row">
            <nav className="footer-nav-links" aria-label="Footer links">
              <span className="orkut-link" onClick={() => handleMenuChange('home')}>Home</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => handleMenuChange('profile')}>Profile</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => handleMenuChange('scrapbook')}>Scrapbook</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => handleMenuChange('friends')}>Friends</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              <span className="orkut-link" onClick={() => handleMenuChange('communities')}>Communities</span>
              <span className="footer-bullet" aria-hidden="true">&bull;</span>
              {!currentUser && (
                <>
                  <span className="orkut-link" onClick={() => navigate('/auth')}>Sign In / Join</span>
                  <span className="footer-bullet" aria-hidden="true">&bull;</span>
                </>
              )}
              <span className="orkut-link" onClick={() => setShowReportAbuseModal(true)}>Safety Center</span>
            </nav>
            <div className="footer-copyright">
              &copy; {new Date().getFullYear()} Orkiva. Old Friends. New Connections.
            </div>
          </div>
        </div>
      </footer>

      {/* Edit Profile & Onboarding Modal */}
      {showEditProfileModal && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditProfileModal(false)}
          onSave={handleSaveProfile}
        />
      )}

      {/* Karma Rating Modal */}
      {showRateModal && (
        <RateUserModal
          targetUser={profile}
          initialKarma={profile.karma}
          onClose={() => setShowRateModal(false)}
          onRate={handleRateUser}
        />
      )}

      {/* Lightbox, Scrap, Message, Community, and Abuse Modals */}
      {lightboxIndex !== null && (
        <PhotoLightboxModal
          photos={profile.photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNext={() =>
            setLightboxIndex((lightboxIndex + 1) % profile.photos.length)
          }
          onPrev={() =>
            setLightboxIndex(
              (lightboxIndex - 1 + profile.photos.length) % profile.photos.length
            )
          }
        />
      )}

      {showScrapModal && (
        <SendScrapModal
          recipient={profile}
          onClose={() => setShowScrapModal(false)}
          onSubmitScrap={scrapbook.addScrap}
        />
      )}

      {showMessageModal && (
        <SendMessageModal
          recipient={messageRecipient || profile}
          onClose={() => {
            setShowMessageModal(false);
            setMessageRecipient(null);
          }}
        />
      )}

      {selectedCommunity && (
        <CommunityModal
          community={selectedCommunity}
          onClose={() => setSelectedCommunity(null)}
          onToggleJoin={handleToggleJoinCommunity}
        />
      )}

      {showAddPhotoModal && (
        <AddPhotoModal
          onClose={() => setShowAddPhotoModal(false)}
          onAddPhoto={(newPhoto) => {
            setProfile((prev) => ({
              ...prev,
              photos: [newPhoto, ...prev.photos]
            }));
          }}
        />
      )}

      {showReportAbuseModal && (
        <ReportAbuseModal
          onClose={() => setShowReportAbuseModal(false)}
          onSubmitReport={async (reason) => {
            if (currentUser && profile.id) {
              await supabaseService.submitReport(currentUser.id, profile.id, reason);
            }
            setShowReportAbuseModal(false);
            setWelcomeBanner('Report submitted to Orkiva Safety Team. Thank you.');
            setTimeout(() => setWelcomeBanner(null), 4000);
          }}
        />
      )}

      <style>{`
        .orkut-page-container {
          min-height: 100vh;
          background-color: var(--color-surface-page, #F6F3FC);
          display: flex;
          flex-direction: column;
        }

        .orkut-main-body {
          max-width: 990px;
          width: 100%;
          margin: 10px auto 30px auto;
          padding: 0 10px;
          flex: 1;
        }

        .welcome-login-banner {
          background: #f0fdf4;
          border: 1px solid #86efac;
          color: #166534;
          padding: 8px 12px;
          border-radius: var(--radius-sm, 3px);
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(22, 101, 52, 0.1);
        }

        .banner-icon-pill {
          background: #16a34a;
          color: #ffffff;
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .banner-text-content {
          flex: 1;
        }

        .banner-close-btn {
          background: transparent;
          border: none;
          color: #166534;
          cursor: pointer;
          font-size: 12px;
          padding: 2px 4px;
        }

        .orkiva-footer {
          background: #ffffff;
          border-top: 1px solid var(--color-border-card, #D8CBF0);
          margin-top: auto;
          padding: 14px 0 18px 0;
        }

        .orkiva-footer-content {
          max-width: 990px;
          margin: 0 auto;
          padding: 0 10px;
        }

        .orkiva-footer-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--color-border-subtle, #EAE2F8);
          margin-bottom: 8px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .orkiva-footer-brand {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .footer-logo-img {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          object-fit: contain;
          border: 1px solid var(--color-border-card, #D8CBF0);
        }

        .footer-brand-text {
          display: flex;
          align-items: baseline;
          gap: 6px;
          flex-wrap: wrap;
        }

        .footer-brand-title {
          font-weight: 800;
          font-size: 15px;
          color: var(--color-brand-primary, #6A42B8);
        }

        .footer-tagline {
          font-size: 11px;
          color: var(--color-text-secondary, #555555);
          font-style: italic;
        }

        .footer-evolution-badge {
          font-size: 10px;
          color: var(--color-brand-hover, #4B2C85);
          background: var(--color-surface-header, #EAE2F8);
          border: 1px solid var(--color-border-card, #D8CBF0);
          padding: 2px 8px;
          border-radius: 10px;
          font-weight: 600;
        }

        .footer-bottom-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          color: var(--color-text-secondary, #666666);
          flex-wrap: wrap;
          gap: 8px;
        }

        .footer-nav-links {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .footer-bullet {
          color: var(--color-border-card, #D8CBF0);
          font-size: 8px;
        }

        .footer-copyright {
          color: var(--color-text-muted, #888888);
          font-size: 10px;
        }
      `}</style>
    </div>
  );
}

export default App;
