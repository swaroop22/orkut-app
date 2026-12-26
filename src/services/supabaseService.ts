import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { initialProfile, initialFriends, initialUpdates, initialScraps, initialCommunities } from '../data/mockData';
import { UserProfile, FeedPost, ScrapItem, ScrapPage, Community, Friend, FriendLists } from '../types';

export interface ProfileRecord {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  tagline?: string;
  bio?: string;
  gender?: string;
  birthday?: string;
  location?: string;
  relationship_status?: string;
  interested_in?: string;
  looking_for?: string;
  interests?: string[];
  is_online?: boolean;
  last_seen?: string;
}

export interface RatingAverages {
  trust: number;
  cool: number;
  crush: number;
  totalVotes: number;
}

const SCRAPS_PER_PAGE = 50;
const SCRAP_COLUMNS =
  'id, content, created_at, is_private, sender_id, receiver_id, parent_scrap_id, sender:profiles!sender_id(username, full_name, avatar_url)';

/**
 * Enterprise Supabase Service with Seamless Fallback
 * Provides complete data access, authentication, storage, and real-time presence.
 */
class SupabaseService {
  private onlineUsers: Set<string> = new Set();
  private presenceChannel: any = null;
  private demoFriends: FriendLists = {
    friends: initialFriends.slice(1).map((f) => ({ ...f, friendshipId: f.id })),
    incoming: initialFriends.slice(0, 1).map((f) => ({ ...f, friendshipId: f.id })),
    outgoing: []
  };
  private demoScraps: ScrapItem[] = [...initialScraps] as unknown as ScrapItem[];

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  public async getSession() {
    if (!isSupabaseConfigured()) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  }

  public async getCurrentUser() {
    if (!isSupabaseConfigured()) return null;
    const { data } = await supabase.auth.getUser();
    return data.user;
  }

  public onAuthStateChange(callback: (event: string, session: any) => void) {
    if (!isSupabaseConfigured()) return { unsubscribe: () => {} };
    const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
    return subscription;
  }

  public async signInWithEmail(email: string, password: string) {
    this.requireSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  /** Returns true when the new member must confirm their email before signing in. */
  public async signUpWithEmail(details: {
    email: string;
    password: string;
    fullName: string;
    username: string;
    birthday: string;
    city: string;
  }): Promise<boolean> {
    this.requireSupabase();

    const { data: existing, error: lookupError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', details.username)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) throw new Error('That username is already taken. Please choose another.');

    const { data, error } = await supabase.auth.signUp({
      email: details.email,
      password: details.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: details.fullName,
          username: details.username,
          birthday: details.birthday,
          location: details.city
        }
      }
    });
    if (error) throw error;
    return !data.session;
  }

  public async signInWithGoogle() {
    this.requireSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
    if (error) throw error;
  }

  public async sendPasswordReset(email: string) {
    this.requireSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?mode=reset`
    });
    if (error) throw error;
  }

  /** Works only after opening the emailed reset link, which signs the member in. */
  public async updatePassword(password: string) {
    this.requireSupabase();
    if (!(await this.getSession())) {
      throw new Error('This reset link is invalid or has expired. Please request a new one.');
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  }

  private requireSupabase() {
    if (!isSupabaseConfigured()) {
      throw new Error('Accounts are not available yet: this site is not connected to Supabase.');
    }
  }

  public async signOut() {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
  }

  // ==========================================
  // PROFILES
  // ==========================================

  /** Returns null when no member has this username. Throws when it could not be checked. */
  public async getProfileByUsername(username: string): Promise<UserProfile | null> {
    const defaultProfile: UserProfile = {
      id: 'divyaa',
      name: initialProfile.name,
      avatar: initialProfile.avatar,
      status: 'online',
      statusQuote: initialProfile.statusQuote,
      karma: initialProfile.karma,
      aboutMe: initialProfile.aboutMe,
      interests: initialProfile.interests,
      photos: initialProfile.photos
    };

    if (!isSupabaseConfigured()) {
      return defaultProfile;
    }

    const cleanUsername = username.toLowerCase().trim();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', cleanUsername)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    // Fetch rating averages
    const ratings = await this.getRatingAverages(data.id);

    return {
      id: data.id,
      name: data.full_name || data.username,
      avatar: data.avatar_url || '/default-avatar.svg',
      status: this.isUserOnline(data.id) ? 'online' : (data.is_online ? 'online' : 'offline'),
      statusQuote: data.tagline || '',
      karma: {
        trusty: Math.max(1, Math.min(3, Math.round(ratings.trust || 3))),
        cool: Math.max(1, Math.min(3, Math.round(ratings.cool || 3))),
        sexy: Math.max(1, Math.min(3, Math.round(ratings.crush || 3)))
      },
      aboutMe: {
        bio: (data.bio || '').split('\n\n').filter(Boolean),
        gender: data.gender || '',
        birthday: data.birthday || '',
        location: data.location || '',
        relationshipStatus: data.relationship_status || '',
        interestedIn: data.interested_in || '',
        lookingFor: data.looking_for || ''
      },
      interests: data.interests || [],
      photos: defaultProfile.photos
    };
  }

  public async getProfileById(userId: string): Promise<ProfileRecord | null> {
    if (!isSupabaseConfigured()) return null;
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    return data;
  }

  public async updateProfile(userId: string, updates: Partial<ProfileRecord>) {
    if (!isSupabaseConfigured()) return { data: updates, error: null };
    return await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
  }

  // ==========================================
  // STORAGE (Avatars & Photos)
  // ==========================================

  public async uploadAvatar(userId: string, file: File): Promise<string> {
    if (!isSupabaseConfigured()) {
      return URL.createObjectURL(file);
    }

    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif'
    };
    const extension = extensions[file.type];
    if (!extension) throw new Error('Please choose a JPG, PNG, WebP or GIF image.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Please choose an image smaller than 5 MB.');

    // Storage rules only allow uploads into the member's own folder.
    const filePath = `${userId}/avatar_${Date.now()}.${extension}`;
    const { error } = await supabase.storage.from('avatars').upload(filePath, file);
    if (error) throw error;
    return supabase.storage.from('avatars').getPublicUrl(filePath).data.publicUrl;
  }

  // ==========================================
  // RATINGS (😊 Trusty, 🧊 Cool, ♥ Crush)
  // ==========================================

  public async getRatingAverages(targetUserId: string): Promise<RatingAverages> {
    if (!isSupabaseConfigured()) {
      return { trust: 3, cool: 3, crush: 3, totalVotes: 12 };
    }

    try {
      // Individual votes are private, so read the averages view instead.
      const { data, error } = await supabase
        .from('profile_rating_averages')
        .select('total_votes, avg_trust, avg_cool, avg_crush')
        .eq('target_user_id', targetUserId)
        .maybeSingle();

      if (error || !data) {
        return { trust: 3, cool: 3, crush: 3, totalVotes: 0 };
      }

      return {
        trust: Number(data.avg_trust),
        cool: Number(data.avg_cool),
        crush: Number(data.avg_crush),
        totalVotes: data.total_votes
      };
    } catch {
      return { trust: 3, cool: 3, crush: 3, totalVotes: 0 };
    }
  }

  public async rateUser(voterId: string, targetUserId: string, trust: number, cool: number, crush: number) {
    if (!isSupabaseConfigured()) return { success: true };
    const { error } = await supabase.from('ratings').upsert(
      {
        voter_id: voterId,
        target_user_id: targetUserId,
        trust_score: trust,
        cool_score: cool,
        crush_score: crush,
        created_at: new Date().toISOString()
      },
      { onConflict: 'voter_id,target_user_id' }
    );
    return { success: !error, error };
  }

  // ==========================================
  // FRIENDS
  // ==========================================

  public async getFriendships(memberId: string): Promise<FriendLists> {
    if (!isSupabaseConfigured()) return this.demoFriends;

    const person = 'id, username, full_name, avatar_url, tagline, location';
    const { data, error } = await supabase
      .from('friendships')
      .select(`id, status, user_id_1, sender:profiles!user_id_1(${person}), receiver:profiles!user_id_2(${person})`)
      .or(`user_id_1.eq.${memberId},user_id_2.eq.${memberId}`);
    if (error) throw error;

    const lists: FriendLists = { friends: [], incoming: [], outgoing: [] };
    for (const row of (data || []) as any[]) {
      const isSender = row.user_id_1 === memberId;
      const friend = { ...this.toFriend(isSender ? row.receiver : row.sender), friendshipId: row.id };
      if (row.status === 'accepted') lists.friends.push(friend);
      else if (isSender) lists.outgoing.push(friend);
      else lists.incoming.push(friend);
    }
    lists.friends.sort((a, b) => a.fullName.localeCompare(b.fullName));
    return lists;
  }

  private toFriend(row: any): Friend {
    return {
      id: row.id,
      name: row.username,
      fullName: row.full_name,
      avatar: row.avatar_url || '/default-avatar.svg',
      status: row.tagline || row.location || ''
    };
  }

  public async sendFriendRequest(senderId: string, receiverId: string) {
    this.requireSupabase();
    const { error } = await supabase.from('friendships').insert({ user_id_1: senderId, user_id_2: receiverId });
    // 23505: a request between these two already exists, perhaps sent by the other person
    if (error && error.code !== '23505') throw error;
  }

  public async acceptFriendRequest(friendshipId: string) {
    if (!isSupabaseConfigured()) {
      const { friends, incoming, outgoing } = this.demoFriends;
      this.demoFriends = {
        friends: [...friends, ...incoming.filter((f) => f.friendshipId === friendshipId)],
        incoming: incoming.filter((f) => f.friendshipId !== friendshipId),
        outgoing
      };
      return;
    }
    const { data, error } = await supabase
      .from('friendships')
      .update({ status: 'accepted', updated_at: new Date().toISOString() })
      .eq('id', friendshipId)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new Error('This request is no longer available.');
  }

  /** Declines or cancels a request, or ends a friendship. */
  public async removeFriendship(friendshipId: string) {
    if (!isSupabaseConfigured()) {
      const keep = (list: Friend[]) => list.filter((f) => f.friendshipId !== friendshipId);
      const { friends, incoming, outgoing } = this.demoFriends;
      this.demoFriends = { friends: keep(friends), incoming: keep(incoming), outgoing: keep(outgoing) };
      return;
    }
    const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
    if (error) throw error;
  }

  // ==========================================
  // SCRAPS
  // ==========================================

  /** One page of a scrapbook, newest first. Pass the oldest loaded date to get the next page. */
  public async getScraps(ownerId: string, before?: string): Promise<ScrapPage> {
    if (!isSupabaseConfigured()) {
      const items = this.demoScraps.filter((s) => s.receiverId === ownerId);
      return { items, total: items.length, hasMore: false };
    }

    let query = supabase
      .from('scraps')
      .select(SCRAP_COLUMNS, { count: 'exact' })
      .eq('receiver_id', ownerId)
      .is('parent_scrap_id', null)
      .order('created_at', { ascending: false })
      .limit(SCRAPS_PER_PAGE);
    if (before) query = query.lt('created_at', before);

    const { data, error, count } = await query;
    if (error) throw error;
    const items = (data || []).map((row) => this.toScrap(row));
    if (items.length === 0) return { items, total: 0, hasMore: false };

    // Only show replies the owner sent or received, so they can always delete what is on their page.
    const { data: replies, error: repliesError } = await supabase
      .from('scraps')
      .select(SCRAP_COLUMNS)
      .in('parent_scrap_id', items.map((s) => s.id))
      .or(`receiver_id.eq.${ownerId},sender_id.eq.${ownerId}`)
      .order('created_at', { ascending: true });
    if (repliesError) throw repliesError;

    const total = count ?? items.length;
    return {
      items: items.map((scrap) => ({
        ...scrap,
        replies: (replies || []).filter((r: any) => r.parent_scrap_id === scrap.id).map((r) => this.toScrap(r))
      })),
      total,
      hasMore: total > items.length
    };
  }

  private toScrap(row: any): ScrapItem {
    return {
      id: row.id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      author: row.sender.full_name,
      username: row.sender.username,
      avatar: row.sender.avatar_url || '/default-avatar.svg',
      message: row.content,
      isPrivate: row.is_private,
      createdAt: row.created_at,
      timeAgo: this.formatTimeAgo(new Date(row.created_at))
    };
  }

  public async sendScrap(senderId: string, receiverId: string, content: string, isPrivate = false, parentScrapId?: string) {
    if (!isSupabaseConfigured()) {
      const scrap: ScrapItem = {
        id: `demo_${Date.now()}`,
        senderId,
        receiverId,
        author: initialProfile.name,
        username: 'divyaa',
        avatar: initialProfile.avatar,
        message: content,
        isPrivate,
        createdAt: new Date().toISOString(),
        timeAgo: 'Just now'
      };
      this.demoScraps = parentScrapId
        ? this.demoScraps.map((s) => (s.id === parentScrapId ? { ...s, replies: [...(s.replies || []), scrap] } : s))
        : [scrap, ...this.demoScraps];
      return;
    }

    const { error } = await supabase.from('scraps').insert({
      sender_id: senderId,
      receiver_id: receiverId,
      content,
      is_private: isPrivate,
      parent_scrap_id: parentScrapId || null
    });
    if (error) throw error;
  }

  public async deleteScrap(scrapId: string) {
    if (!isSupabaseConfigured()) {
      this.demoScraps = this.demoScraps
        .filter((s) => s.id !== scrapId)
        .map((s) => ({ ...s, replies: s.replies?.filter((r) => r.id !== scrapId) }));
      return;
    }
    const { error } = await supabase.from('scraps').delete().eq('id', scrapId);
    if (error) throw error;
  }

  // ==========================================
  // UPDATES & LIKES & COMMENTS
  // ==========================================

  public async getUpdates(): Promise<FeedPost[]> {
    if (!isSupabaseConfigured()) {
      return [...initialUpdates] as unknown as FeedPost[];
    }

    try {
      const { data, error } = await supabase
        .from('updates')
        .select(`
          id,
          content,
          image_url,
          created_at,
          user:user_id (id, full_name, avatar_url),
          likes:update_likes(user_id),
          comments:update_comments(
            id,
            content,
            created_at,
            author:user_id(full_name, avatar_url)
          )
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error || !data || data.length === 0) {
        return [...initialUpdates] as unknown as FeedPost[];
      }

      return data.map((u: any) => ({
        id: u.id,
        author: u.user?.full_name || 'Member',
        avatar: u.user?.avatar_url || '/default-avatar.svg',
        actionText: u.content,
        photoUrl: u.image_url,
        timeAgo: this.formatTimeAgo(new Date(u.created_at)),
        likes: (u.likes || []).length,
        userLiked: false,
        comments: (u.comments || []).map((c: any) => ({
          id: c.id,
          author: c.author?.full_name || 'Member',
          avatar: c.author?.avatar_url || '/default-avatar.svg',
          text: c.content,
          timeAgo: this.formatTimeAgo(new Date(c.created_at))
        }))
      }));
    } catch {
      return [...initialUpdates] as unknown as FeedPost[];
    }
  }

  public async toggleUpdateLike(updateId: string, userId: string, currentlyLiked: boolean) {
    if (!isSupabaseConfigured()) return { success: true };
    if (currentlyLiked) {
      await supabase.from('update_likes').delete().eq('update_id', updateId).eq('user_id', userId);
    } else {
      await supabase.from('update_likes').insert({ update_id: updateId, user_id: userId });
    }
    return { success: true };
  }

  public async addUpdateComment(updateId: string, userId: string, content: string) {
    if (!isSupabaseConfigured()) return { success: true };
    return await supabase.from('update_comments').insert({ update_id: updateId, user_id: userId, content });
  }

  // ==========================================
  // COMMUNITIES
  // ==========================================

  public async getCommunities(userId?: string): Promise<Community[]> {
    if (!isSupabaseConfigured()) {
      return [...initialCommunities] as Community[];
    }

    try {
      const { data, error } = await supabase
        .from('communities')
        .select(`
          id,
          name,
          icon,
          description,
          category,
          color,
          member_count,
          members:community_members(user_id)
        `)
        .order('member_count', { ascending: false });

      if (error || !data || data.length === 0) {
        return [...initialCommunities] as Community[];
      }

      return data.map((c: any) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        description: c.description || '',
        category: c.category || 'General',
        color: c.color || '#6A42B8',
        members: c.member_count,
        joined: userId ? (c.members || []).some((m: any) => m.user_id === userId) : false
      }));
    } catch {
      return [...initialCommunities] as Community[];
    }
  }

  public async toggleCommunityMembership(communityId: string, userId: string, isJoined: boolean) {
    if (!isSupabaseConfigured()) return { success: true };
    if (isJoined) {
      await supabase.from('community_members').delete().eq('community_id', communityId).eq('user_id', userId);
    } else {
      await supabase.from('community_members').insert({ community_id: communityId, user_id: userId });
    }
    return { success: true };
  }

  // ==========================================
  // SEARCH
  // ==========================================

  public async search(term: string): Promise<{ profiles: Friend[]; communities: Community[] }> {
    const q = term.toLowerCase().trim();
    if (!q) return { profiles: [], communities: [] };

    if (!isSupabaseConfigured()) {
      const matchedFriends = initialFriends.filter((f) =>
        f.fullName.toLowerCase().includes(q) || f.name.toLowerCase().includes(q)
      );
      const matchedCommunities = initialCommunities.filter((c) =>
        c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      );
      return {
        profiles: matchedFriends,
        communities: matchedCommunities as Community[]
      };
    }

    // Quoted, so commas and brackets in the search text are not read as filter syntax
    const pattern = `"%${q.replace(/[\\%_]/g, '\\$&').replace(/[\\"]/g, '\\$&')}%"`;

    try {
      const [profilesRes, commRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, username, full_name, avatar_url, location, is_online, tagline')
          .or(`full_name.ilike.${pattern},username.ilike.${pattern},location.ilike.${pattern}`)
          .limit(10),
        supabase
          .from('communities')
          .select('*')
          .or(`name.ilike.${pattern},description.ilike.${pattern}`)
          .limit(10)
      ]);

      const profiles = (profilesRes.data || []).map((p) => this.toFriend(p));

      const communities = (commRes.data || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        description: c.description,
        category: c.category,
        color: c.color,
        members: c.member_count,
        joined: false
      }));

      return { profiles, communities };
    } catch {
      return { profiles: [], communities: [] };
    }
  }

  // ==========================================
  // ABUSE REPORTING
  // ==========================================

  public async submitReport(reporterId: string, reportedUserId: string, reason: string) {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }
    const { error } = await supabase.from('reports').insert({
      reporter_id: reporterId,
      reported_user_id: reportedUserId,
      reason
    });
    return { success: !error, error };
  }

  // ==========================================
  // REAL-TIME PRESENCE
  // ==========================================

  public initPresence(userId: string, username: string, onPresenceChange?: (onlineIds: string[]) => void) {
    if (!isSupabaseConfigured() || !userId) return;

    if (this.presenceChannel) {
      supabase.removeChannel(this.presenceChannel);
    }

    this.presenceChannel = supabase.channel('online_presence', {
      config: { presence: { key: userId } }
    });

    this.presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = this.presenceChannel.presenceState();
        this.onlineUsers = new Set(Object.keys(state));
        if (onPresenceChange) {
          onPresenceChange(Array.from(this.onlineUsers));
        }
      })
      .on('presence', { event: 'join' }, ({ key }: any) => {
        this.onlineUsers.add(key);
        if (onPresenceChange) {
          onPresenceChange(Array.from(this.onlineUsers));
        }
      })
      .on('presence', { event: 'leave' }, ({ key }: any) => {
        this.onlineUsers.delete(key);
        if (onPresenceChange) {
          onPresenceChange(Array.from(this.onlineUsers));
        }
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await this.presenceChannel.track({
            userId,
            username,
            online_at: new Date().toISOString()
          });
        }
      });
  }

  public isUserOnline(userId: string): boolean {
    return this.onlineUsers.has(userId);
  }

  private formatTimeAgo(date: Date): string {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}

export const supabaseService = new SupabaseService();
