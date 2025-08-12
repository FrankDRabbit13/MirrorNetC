export interface Circle {
  id: string;
  name: string;
  description: string;
  members: string[]; // Array of user IDs
  createdBy: string; // User ID
  createdAt: Date;
  updatedAt: Date;
  isPrivate: boolean;
  inviteCode?: string;
  category: CircleCategory;
  ecoRating?: number; // Average eco-rating of the circle
  memberCount: number;
  imageUrl?: string;
}

export type CircleCategory = 
  | "family"
  | "friends"
  | "work"
  | "hobby"
  | "community"
  | "other";

export interface CircleMember {
  userId: string;
  circleId: string;
  joinedAt: Date;
  role: CircleRole;
  status: MembershipStatus;
}

export type CircleRole = 
  | "owner"
  | "admin"
  | "member";

export type MembershipStatus = 
  | "active"
  | "invited"
  | "pending"
  | "blocked";

export interface CircleInvite {
  id: string;
  circleId: string;
  invitedBy: string;
  invitedEmail: string;
  status: InviteStatus;
  createdAt: Date;
  expiresAt: Date;
  code: string;
}

export type InviteStatus = 
  | "pending"
  | "accepted"
  | "declined"
  | "expired";

export interface CirclePost {
  id: string;
  circleId: string;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  likes: number;
  comments: number;
  attachments?: string[]; // Array of attachment URLs
  type: PostType;
}

export type PostType = 
  | "text"
  | "image"
  | "video"
  | "link"
  | "event";
