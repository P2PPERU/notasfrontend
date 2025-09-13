// types/index.ts

export type PlayerTag = 
  | 'FISH' 
  | 'REG' 
  | 'SHARK' 
  | 'NIT' 
  | 'LAG' 
  | 'TAG' 
  | 'MANIAC' 
  | 'STATION' 
  | 'UNKNOWN';

export type Stake = 
  | 'NL2' 
  | 'NL5' 
  | 'NL10' 
  | 'NL25' 
  | 'NL50' 
  | 'NL100' 
  | 'NL200' 
  | 'NL500' 
  | 'NL1000';

export type NoteVisibility = 'PRIVATE' | 'GROUP' | 'PUBLIC';

export interface Player {
  id: string;
  nick: string;
  nickNormalized: string;
  primaryTag: PlayerTag;
  stakes: Stake[];
  lastSeenAt: string;
  createdAt: string;
  updatedAt: string;
  createdById: string;
  notes?: Note[];
  _count?: {
    notes: number;
  };
}

export interface Note {
  id: string;
  content: string;
  visibility: NoteVisibility;
  confidence: number;
  stake?: Stake;
  createdAt: string;
  updatedAt: string;
  playerId: string;
  player?: Player;
  authorId: string;
  author?: {
    id: string;
    username: string;
    reputation?: {
      level: number;
      accuracyScore: number;
    };
  };
  groupId?: string;
  group?: {
    id: string;
    name: string;
  };
  confirmations?: Array<{
    confirmed: boolean;
    userId: string;
  }>;
  userConfirmed?: boolean;
  confirmationCount?: number;
  _count?: {
    confirmations: number;
  };
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  minStake: Stake;
  maxMembers: number;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  members?: GroupMember[];
  _count?: {
    members: number;
    notes: number;
  };
}

export interface GroupMember {
  id: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
  userId: string;
  groupId: string;
  user?: {
    id: string;
    username: string;
  };
}

export interface Table {
  id: string;
  name: string;
  imageUrl?: string;
  stake: Stake;
  isActive: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
  players?: TablePlayer[];
}

export interface TablePlayer {
  id: string;
  seatNumber: number;
  tableId: string;
  playerId: string;
  player?: Player;
}

// Form types
export interface LoginForm {
  emailOrUsername: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface CreatePlayerForm {
  nick: string;
  primaryTag: PlayerTag;
  stakes: Stake[];
  initialNote?: string;
}

export interface CreateNoteForm {
  playerId: string;
  content: string;
  visibility: NoteVisibility;
  confidence: number;
  stake?: Stake;
  groupId?: string;
}

// Utils
export const playerTagConfig = {
  FISH: { label: '🐟 Fish', color: 'text-green-500', bgColor: 'bg-green-500/20' },
  REG: { label: '📊 Regular', color: 'text-yellow-500', bgColor: 'bg-yellow-500/20' },
  SHARK: { label: '🦈 Shark', color: 'text-red-500', bgColor: 'bg-red-500/20' },
  NIT: { label: '🗿 Nit', color: 'text-purple-500', bgColor: 'bg-purple-500/20' },
  LAG: { label: '🔥 LAG', color: 'text-orange-500', bgColor: 'bg-orange-500/20' },
  TAG: { label: '🎯 TAG', color: 'text-blue-500', bgColor: 'bg-blue-500/20' },
  MANIAC: { label: '🤪 Maniac', color: 'text-pink-500', bgColor: 'bg-pink-500/20' },
  STATION: { label: '📞 Station', color: 'text-cyan-500', bgColor: 'bg-cyan-500/20' },
  UNKNOWN: { label: '❓ Unknown', color: 'text-gray-500', bgColor: 'bg-gray-500/20' },
};

export const stakeColors: Record<Stake, string> = {
  NL2: 'text-gray-400',
  NL5: 'text-gray-500',
  NL10: 'text-blue-400',
  NL25: 'text-blue-500',
  NL50: 'text-green-400',
  NL100: 'text-green-500',
  NL200: 'text-yellow-400',
  NL500: 'text-orange-400',
  NL1000: 'text-red-400',
};