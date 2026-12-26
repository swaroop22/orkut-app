/**
 * Orkiva Enterprise Domain Models & TypeScript Interfaces
 * Architecture standards matching production social platforms.
 */

export interface KarmaRating {
  trusty: number; // 1-3 smiley rating
  cool: number;   // 1-3 cool rating
  sexy: number;   // 1-3 hearts/flames rating
}

export interface AboutMe {
  bio: string[];
  gender: string;
  birthday: string;
  location: string;
  relationshipStatus: string;
  interestedIn: string;
  lookingFor: string;
}

export interface PhotoItem {
  id: string;
  url: string;
  title: string;
  caption: string;
}

export interface Friend {
  id: string;
  friendshipId?: string;
  name: string; // username
  fullName: string;
  avatar: string;
  status: string;
  online?: boolean;
}

export interface FriendLists {
  friends: Friend[];
  incoming: Friend[]; // requests waiting for this member's answer
  outgoing: Friend[]; // requests this member sent
}

export interface CommentItem {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timeAgo: string;
}

export interface FeedPost {
  id: string;
  author: string;
  avatar: string;
  actionText: string;
  target?: string;
  photoUrl?: string;
  timeAgo: string;
  likes: number;
  userLiked: boolean;
  comments: CommentItem[];
}

export interface ScrapItem {
  id: string;
  senderId: string;
  receiverId: string;
  author: string;
  username: string;
  avatar: string;
  message: string;
  createdAt: string;
  timeAgo: string;
  isPrivate: boolean;
  replies?: ScrapItem[];
}

export interface ScrapPage {
  items: ScrapItem[];
  total: number;
  hasMore: boolean;
}

export type ReactionType = 'heart' | 'like' | 'smile';

export interface ReactionItem {
  id: string;
  author: string;
  avatar: string;
  comment: string;
  timeAgo: string;
  type: ReactionType;
}

export interface Community {
  id: string;
  name: string;
  members: number;
  category: string;
  icon: string;
  color: string;
  description: string;
  joined: boolean;
}

export interface GroupItem {
  id: string;
  name: string;
  members: number;
  icon: string;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  statusQuote: string;
  karma: KarmaRating;
  aboutMe: AboutMe;
  interests: string[];
  photos: PhotoItem[];
}

export type NavTabId = 'home' | 'profile' | 'scrapbook' | 'friends' | 'communities' | 'auth';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignUpFormData {
  fullName: string;
  username: string;
  email: string;
  password: string;
  birthday: string;
  city: string;
}
