export interface Friendship {
  id: string;
  uids: string[];
  status: "pending" | "accepted" | "declined";
  actionUserId: string;
  createdAt: number;
}
export interface Bill {
  id: string;
  description: string;
  totalAmount: number;
  payerUid: string;
  createdByUid: string;
  participantIds: string[];
  shares: Record<string, number>;
  timestamp: number;
}
