export interface TrustedCircle {
  id: string;
  ownerId: string;
  name: string;
  inviteCode: string;
  createdAt: string;
  memberCount: number;
}

export interface CircleSharingPolicy {
  circleId: string;
  enabled: boolean;
  sharePhase: boolean;
  shareCycleDay: boolean;
  shareSupportEnergy: boolean;
}

export interface CircleProjectedStatus {
  circleId: string;
  ownerDisplayName: string;
  isVisible: boolean;
  phaseLabelIt: string | null;
  dayInCycle: number | null;
  cycleLength: number | null;
  energyProfileIt: string | null;
  supportHintIt: string | null;
}