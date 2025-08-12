import { Timestamp } from "firebase/firestore";

export type User = {
  id: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  email: string;
  photoUrl: string;
  isPremium?: boolean;
  isAdmin?: boolean;
  displayName_lowercase?: string;
  ecoScores?: TraitScore[];
  familyScores?: TraitScore[];
  attractionScores?: TraitScore[];
  revealTokens?: number;
  lastTokenReset?: Timestamp | Date;
  createdAt?: Timestamp;
  stripeId?: string;
};

export type TraitScore = {
  name: string;
  averageScore: number;
};

export type Circle = {
  id: string;
  ownerId: string;
  name: "Friends" | "Family" | "Work" | "General";
  members: User[];
  traits: TraitScore[];
  memberIds: string[];
  historicalRatings?: RatingCycle[];
  myRatings?: Record<string, Timestamp | null>;
};

export type Rating = {
  id: string;
  fromUserId: string;
  toUserId: string;
  circleId: string;
  circleName: Circle['name'];
  ratings: Record<string, number>;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

export type AttractionRating = {
  id: string;
  fromUserId: string;
  fromUser?: User;
  toUserId: string;
  ratings: Record<string, number>;
  isAnonymous: boolean;
  isOutOfCircles?: boolean;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  revealRequestStatus?: 'none' | 'pending' | 'accepted' | 'declined';
};

export type RevealRequest = {
  id: string;
  fromUserId: string;
  fromUser?: User;
  toUserId: string;
  ratingId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Timestamp;
};

export type RatingCycle = {
  date: Date;
  averageScore: number;
};

export const traitDefinitions: Record<string, string> = {
  // Family
  "Caring": "Shows kindness and concern for others' well-being and feelings.",
  "Respectful": "Treats others with consideration and values their opinions and boundaries.",
  "Dependable": "Can be relied upon to follow through on commitments and promises.",
  "Loving": "Expresses affection, warmth, and deep care for family members.",
  "Protective": "Instinctively looks out for the safety and best interests of the family.",
  // Work
  "Professional": "Maintains a high standard of conduct, ethics, and competence in a work environment.",
  "Reliable": "Consistently delivers quality work on time and can be counted on by colleagues.",
  "Organized": "Manages time, tasks, and resources efficiently to achieve goals.",
  "Collaborative": "Works effectively with others, sharing ideas and contributing to a team effort.",
  "Punctual": "Is consistently on time for meetings, deadlines, and work commitments.",
  // Friends
  "Loyal": "Stands by their friends through good times and bad; is steadfast and faithful.",
  "Honest": "Communicates truthfully and openly, even when it's difficult.",
  "Fun": "Brings energy, humor, and enjoyment to social interactions.",
  "Supportive": "Offers encouragement and help to friends when they are in need.",
  "Encouraging": "Inspires and gives confidence to others to pursue their goals.",
  // General
  "Polite": "Uses good manners and shows consideration in interactions with everyone.",
  "Friendly": "Is approachable, warm, and makes others feel comfortable.",
  "Trustworthy": "Can be confided in and relied upon to be honest and keep promises.",
  "Open-minded": "Is willing to consider new ideas and different perspectives without prejudice.",
  "Observant": "Pays close attention to details and notices things others might miss.",
};

export const attractionTraits: { name: string, definition: string }[] = [
  { name: "Charming", definition: "Has a captivating and delightful personality." },
  { name: "Witty", definition: "Shows quick and inventive verbal humor." },
  { name: "Passionate", definition: "Expresses strong feelings or beliefs with intensity." },
  { name: "Good-looking", definition: "Is physically attractive." },
  { name: "Authenticity", definition: "Is genuine and true to themselves." },
];

export const defaultCircles: Omit<Circle, 'id' | 'members' | 'traits' | 'ownerId' | 'memberIds' | 'historicalRatings' | 'myRatings'> & { traits: { name: string }[] }[] = [
  {
    name: "Family",
    traits: [
      { name: "Caring" },
      { name: "Respectful" },
      { name: "Dependable" },
      { name: "Loving" },
      { name: "Protective" },
    ],
  },
  {
    name: "Work",
    traits: [
      { name: "Professional" },
      { name: "Reliable" },
      { name: "Organized" },
      { name: "Collaborative" },
      { name: "Punctual" },
    ],
  },
  {
    name: "Friends",
    traits: [
      { name: "Loyal" },
      { name: "Honest" },
      { name: "Fun" },
      { name: "Supportive" },
      { name: "Encouraging" },
    ],
  },
  {
    name: "General",
    traits: [
      { name: "Polite" },
      { name: "Friendly" },
      { name: "Trustworthy" },
      { name: "Open-minded" },
      { name: "Observant" },
    ],
  },
];
