import {
  UserProfile,
  Friend,
  FeedPost,
  ScrapItem,
  ReactionItem,
  Community,
  GroupItem
} from '../types';
import {
  initialProfile,
  initialFriends,
  initialUpdates,
  initialScraps,
  initialReactions,
  initialCommunities,
  initialGroups
} from '../data/mockData';

/**
 * Enterprise Profile Service
 * Provides typed access and mutation contracts for Orkiva profile data.
 */
class ProfileService {
  private profile: UserProfile = { ...initialProfile, id: 'user_divyaa' } as UserProfile;
  private friends: Friend[] = [...initialFriends] as Friend[];
  private feedPosts: FeedPost[] = [...initialUpdates] as unknown as FeedPost[];
  private scraps: ScrapItem[] = [...initialScraps] as ScrapItem[];
  private reactions: ReactionItem[] = [...initialReactions] as ReactionItem[];
  private communities: Community[] = [...initialCommunities] as Community[];
  private groups: GroupItem[] = [...initialGroups] as GroupItem[];

  // Data Fetchers
  public getProfile(): UserProfile {
    return { ...this.profile };
  }

  public getFriends(): Friend[] {
    return [...this.friends];
  }

  public getFeedPosts(): FeedPost[] {
    return [...this.feedPosts];
  }

  public getScraps(): ScrapItem[] {
    return [...this.scraps];
  }

  public getReactions(): ReactionItem[] {
    return [...this.reactions];
  }

  public getCommunities(): Community[] {
    return [...this.communities];
  }

  public getGroups(): GroupItem[] {
    return [...this.groups];
  }

  // Data Mutations
  public togglePostLike(postId: string): FeedPost[] {
    this.feedPosts = this.feedPosts.map((post) => {
      if (post.id === postId) {
        const nextLiked = !post.userLiked;
        return {
          ...post,
          userLiked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1)
        };
      }
      return post;
    });
    return [...this.feedPosts];
  }

  public addCommentToPost(postId: string, commentText: string): FeedPost[] {
    this.feedPosts = this.feedPosts.map((post) => {
      if (post.id === postId) {
        const newComment = {
          id: `comment_${Date.now()}`,
          author: this.profile.name,
          avatar: this.profile.avatar,
          text: commentText,
          timeAgo: 'Just now'
        };
        return {
          ...post,
          comments: [...(post.comments || []), newComment]
        };
      }
      return post;
    });
    return [...this.feedPosts];
  }

  public addScrap(message: string): ScrapItem[] {
    const newScrap: ScrapItem = {
      id: `scrap_${Date.now()}`,
      author: 'You',
      avatar: this.profile.avatar,
      message,
      timeAgo: 'Just now'
    };
    this.scraps = [newScrap, ...this.scraps];
    return [...this.scraps];
  }

  public deleteScrap(scrapId: string): ScrapItem[] {
    this.scraps = this.scraps.filter((s) => s.id !== scrapId);
    return [...this.scraps];
  }

  public toggleCommunityJoin(communityId: string): Community[] {
    this.communities = this.communities.map((c) => {
      if (c.id === communityId) {
        const nextJoined = !c.joined;
        return {
          ...c,
          joined: nextJoined,
          members: nextJoined ? c.members + 1 : Math.max(0, c.members - 1)
        };
      }
      return c;
    });
    return [...this.communities];
  }
}

export const profileService = new ProfileService();
