import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { initialProfile, initialFriends, initialUpdates, initialScraps, initialCommunities } from '../data/mockData';
import { UserProfile, FeedPost, ScrapItem, Community, Friend } from '../types';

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

/**
 * Enterprise Supabase Service with Seamless Fallback
 * Provides complete data access, authentication, storage, and real-time presence.
 */
class SupabaseService {
  private onlineUsers: Set<string> = new Set();
  private presenceChannel: any = null;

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

  public async signInWithEmail(email: string, pass: string) {
    if (!isSupabaseConfigured()) {
      // Mock sign in
      return {
        data: {
          user: {
            id: 'demo-user-id',
            email,
            user_metadata: { full_name: 'Divyaa Ravi', username: 'divyaa' }
          }
        },
        error: null
      };
    }
    return await supabase.auth.signInWithPassword({ email, password: pass });
  }

  public async signUpWithEmail(email: string, pass: string, fullName: string, username: string) {
    if (!isSupabaseConfigured()) {
      return {
        data: {
          user: {
            id: 'new-user-id',
            email,
            user_metadata: { full_name: fullName, username: username.toLowerCase() }
          }
        },
        error: null
      };
    }

    const res = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          full_name: fullName,
          username: username.toLowerCase().replace(/[^a-z0-9_]/g, '')
        }
      }
    });

    return res;
  }

  public async signInWithGoogle() {
    if (!isSupabaseConfigured()) {
      alert('Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable Google OAuth.');
      return { data: null, error: null };
    }
    return await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
  }

  public async signOut() {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
  }

  // ==========================================
  // PROFILES
  // ==========================================

  public async getProfileByUsername(username: string): Promise<UserProfile> {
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

    try {
      const cleanUsername = username.toLowerCase().trim();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', cleanUsername)
        .maybeSingle();

      if (error || !data) {
        return defaultProfile;
      }

      // Fetch rating averages
      const ratings = await this.getRatingAverages(data.id);

      return {
        id: data.id,
        name: data.full_name || data.username,
        avatar: data.avatar_url || '/divyaa.jpg',
        status: this.isUserOnline(data.id) ? 'online' : (data.is_online ? 'online' : 'offline'),
        statusQuote: data.tagline || '',
        karma: {
          trusty: Math.max(1, Math.min(3, Math.round(ratings.trust || 3))),
          cool: Math.max(1, Math.min(3, Math.round(ratings.cool || 3))),
          sexy: Math.max(1, Math.min(3, Math.round(ratings.crush || 3)))
        },
        aboutMe: {
          bio: (data.bio || '').split('\n\n').filter(Boolean),
          gender: data.gender || 'Not specified',
          birthday: data.birthday || 'Not specified',
          location: data.location || 'Not specified',
          relationshipStatus: data.relationship_status || 'Single',
          interestedIn: data.interested_in || 'Friends',
          lookingFor: data.looking_for || 'Friendship'
        },
        interests: data.interests || defaultProfile.interests,
        photos: defaultProfile.photos
      };
    } catch {
      return defaultProfile;
    }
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

  public async uploadAvatar(userId: string, file: File): Promise<string | null> {
    if (!isSupabaseConfigured()) {
      return URL.createObjectURL(file);
    }

    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/avatar_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      return data.publicUrl;
    } catch (err) {
      console.error('Error uploading avatar:', err);
      return null;
    }
  }

  // ==========================================
  // RATINGS (😊 Trusty, 🧊 Cool, ♥ Crush)
  // ==========================================

  public async getRatingAverages(targetUserId: string): Promise<RatingAverages> {
    if (!isSupabaseConfigured()) {
      return { trust: 3, cool: 3, crush: 3, totalVotes: 12 };
    }

    try {
      const { data, error } = await supabase
        .from('ratings')
        .select('trust_score, cool_score, crush_score')
        .eq('target_user_id', targetUserId);

      if (error || !data || data.length === 0) {
        return { trust: 3, cool: 3, crush: 3, totalVotes: 0 };
      }

      const total = data.length;
      const avgTrust = data.reduce((acc, r) => acc + r.trust_score, 0) / total;
      const avgCool = data.reduce((acc, r) => acc + r.cool_score, 0) / total;
      const avgCrush = data.reduce((acc, r) => acc + r.crush_score, 0) / total;

      return {
        trust: Math.round(avgTrust * 10) / 10,
        cool: Math.round(avgCool * 10) / 10,
        crush: Math.round(avgCrush * 10) / 10,
        totalVotes: total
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
  // SCRAPS
  // ==========================================

  public async getScraps(receiverId: string): Promise<ScrapItem[]> {
    if (!isSupabaseConfigured()) {
      return [...initialScraps];
    }

    try {
      const { data, error } = await supabase
        .from('scraps')
        .select(`
          id,
          content,
          created_at,
          parent_scrap_id,
          sender:sender_id (id, full_name, avatar_url)
        `)
        .eq('receiver_id', receiverId)
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return [...initialScraps];
      }

      return data.map((item: any) => ({
        id: item.id,
        author: item.sender?.full_name || 'Orkiva Member',
        avatar: item.sender?.avatar_url || '/divyaa.jpg',
        message: item.content,
        timeAgo: this.formatTimeAgo(new Date(item.created_at))
      }));
    } catch {
      return [...initialScraps];
    }
  }

  public async sendScrap(senderId: string, receiverId: string, content: string, parentScrapId?: string) {
    if (!isSupabaseConfigured()) {
      return { id: `scrap_${Date.now()}`, success: true };
    }
    const { data, error } = await supabase
      .from('scraps')
      .insert({
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        parent_scrap_id: parentScrapId || null
      })
      .select()
      .single();

    return { data, error, success: !error };
  }

  public async deleteScrap(scrapId: string) {
    if (!isSupabaseConfigured()) return { success: true };
    const { error } = await supabase.from('scraps').delete().eq('id', scrapId);
    return { success: !error, error };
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
        avatar: u.user?.avatar_url || '/divyaa.jpg',
        actionText: u.content,
        photoUrl: u.image_url,
        timeAgo: this.formatTimeAgo(new Date(u.created_at)),
        likes: (u.likes || []).length,
        userLiked: false,
        comments: (u.comments || []).map((c: any) => ({
          id: c.id,
          author: c.author?.full_name || 'Member',
          avatar: c.author?.avatar_url || '/divyaa.jpg',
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
        profiles: matchedFriends as Friend[],
        communities: matchedCommunities as Community[]
      };
    }

    try {
      const [profilesRes, commRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, username, full_name, avatar_url, location, is_online, tagline')
          .or(`full_name.ilike.%${q}%,username.ilike.%${q}%,location.ilike.%${q}%`)
          .limit(10),
        supabase
          .from('communities')
          .select('*')
          .or(`name.ilike.%${q}%,description.ilike.%${q}%`)
          .limit(10)
      ]);

      const profiles = (profilesRes.data || []).map((p: any) => ({
        id: p.id,
        fullName: p.full_name,
        name: p.username,
        avatar: p.avatar_url || '/divyaa.jpg',
        mutualFriends: 12,
        status: p.tagline || p.location || '',
        online: p.is_online
      }));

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
