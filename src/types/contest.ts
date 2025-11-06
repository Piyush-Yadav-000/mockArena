export type ContestType = 'PUBLIC' | 'PRIVATE' | 'EDUCATIONAL';
export type ContestStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'CANCELLED';

export interface Contest {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  type: ContestType;
  status: ContestStatus;
  durationMinutes: number;
  maxParticipants?: number;
  currentParticipants: number;
  registrationEndTime?: string;
  isRated: boolean;
  prizePool?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface ContestResponse extends Contest {
  isRegistered?: boolean;
  canRegister?: boolean;
  timeRemaining?: number;
  problemCount?: number;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  fullName?: string;
  profilePictureUrl?: string;
  totalScore: number;
  problemsSolved: number;
  penaltyTime: number;
  finishTime?: number;
  ratingChange?: number;
  oldRating?: number;
  newRating?: number;
  isLive?: boolean;
}
