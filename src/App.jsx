import React, { useState, useEffect, useCallback } from 'react';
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
  FriendsModal,
  CommunityModal,
  AddPhotoModal,
  ReportAbuseModal,
  EditProfileModal,
  RateUserModal
} from './components/Modals';
import { isDemoMode } from './lib/supabase';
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
  const [friends, setFriends] = useState(() => profileService.getFriends());
  const [updates, setUpdates] = useState(() => profileService.getFeedPosts());
  const [scraps, setScraps] = useState(() => profileService.getScraps());
  const [reactions, setReactions] = useState(() => profileService.getReactions());
  const [communities, setCommunities] = useState(() => profileService.getCommunities());
  const [groups, setGroups] = useState(() => profileService.getGroups());
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Modals
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showScrapModal, setShowScrapModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState(null);
  const [showFriendsModal, setShowFriendsModal] = useState(false);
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
  const targetUsername = pathParts[1] || currentUser?.username || 'divyaa';
  const isOwnProfile = Boolean(currentUser) && currentUser.id === profile.id;

  // Derive activeTab
  const activeTab = ['home', 'profile', 'scrapbook', 'friends', 'communities', 'search', 'auth'].includes(currentSection)
    ? currentSection
    : 'profile';

  // 1. Follow the Supabase session. Supabase also reports the existing session on load.
  const [authUser, setAuthUser] = useState(null);
  const authUserId = authUser?.id;

  useEffect(() => {
    const sub = supabaseService.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user || null);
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

  // 2. Fetch Profile Dynamically based on targetUsername
  useEffect(() => {
    if (activeTab === 'profile' || activeTab === 'scrapbook' || activeTab === 'friends') {
      setIsLoadingProfile(true);
      supabaseService.getProfileByUsername(targetUsername).then((loadedProfile) => {
        setProfile((prev) => ({
          ...prev,
          ...loadedProfile,
          status: onlineUserIds.includes(loadedProfile.id) ? 'online' : loadedProfile.status
        }));
        setIsLoadingProfile(false);
      });
    }
  }, [targetUsername, activeTab, onlineUserIds]);

  // 3. Search Handler
  const handleSearch = useCallback(async (term) => {
    setSearchQuery(term);
    if (!term || !term.trim()) return;

    setIsSearching(true);
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
    const results = await supabaseService.search(term.trim());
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
    else if (tabId === 'profile') navigate(`/profile/${targetUsername || 'divyaa'}`);
    else if (tabId === 'scrapbook') navigate(`/scrapbook/${targetUsername || 'divyaa'}`);
    else if (tabId === 'friends') navigate(`/friends/${targetUsername || 'divyaa'}`);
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

  // Interactions: Post Scrap
  const handleAddScrap = async (scrapText, isPrivate = false) => {
    const newScrap = {
      id: `s_${Date.now()}`,
      author: currentUser?.name || 'You',
      avatar: currentUser?.avatar || '/default-avatar.svg',
      message: scrapText,
      isPrivate,
      timeAgo: 'Just now'
    };
    setScraps([newScrap, ...scraps]);

    if (currentUser && profile.id) {
      await supabaseService.sendScrap(currentUser.id, profile.id, scrapText, isPrivate);
    }
  };

  // Interactions: Delete Scrap
  const handleDeleteScrap = async (scrapId) => {
    setScraps((prev) => prev.filter((s) => s.id !== scrapId));
    await supabaseService.deleteScrap(scrapId);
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

  return (
    <div className="orkut-page-container">
      {/* Top Navbar */}
      <TopNavbar
        activeTab={activeTab}
        setActiveTab={handleMenuChange}
        onSearch={handleSearch}
        currentUser={currentUser}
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

        {/* 1. Profile Page */}
        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            isOwnProfile={isOwnProfile}
            friends={friends}
            updates={updates}
            scraps={scraps}
            reactions={reactions}
            communities={communities}
            groups={groups}
            isLoading={isLoadingProfile}
            onOpenScrapModal={() => setShowScrapModal(true)}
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
            onOpenAllFriends={() => navigate(`/friends/${targetUsername || 'divyaa'}`)}
            onOpenAllScraps={() => navigate(`/scrapbook/${targetUsername || 'divyaa'}`)}
            onToggleLikeUpdate={handleToggleLikeUpdate}
            onAddComment={handleAddComment}
            onAddScrap={handleAddScrap}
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
        {activeTab === 'scrapbook' && (
          <ScrapbookView
            profile={profile}
            scraps={scraps}
            onAddScrap={handleAddScrap}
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
        {activeTab === 'friends' && (
          <FriendsView
            friends={friends}
            profile={profile}
            onSelectFriend={handleSelectFriend}
            onNavigateTab={handleTabChange}
            onOpenMessageModal={(f) => {
              setMessageRecipient(f);
              setShowMessageModal(true);
            }}
          />
        )}

        {/* 5. Dedicated Home Page */}
        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            friends={friends}
            updates={updates}
            scraps={scraps}
            communities={communities}
            onNavigateTab={handleTabChange}
            onSelectFriend={handleSelectFriend}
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
          onSubmitScrap={handleAddScrap}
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

      {showFriendsModal && (
        <FriendsModal
          friends={friends}
          onClose={() => setShowFriendsModal(false)}
          onSelectFriend={(f) => {
            handleSelectFriend(f);
            setShowFriendsModal(false);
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
