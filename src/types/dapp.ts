export interface ContractUser {
  userAddress: string;
  timestamp: bigint;
  timestampReward: bigint;
  directSales: bigint;
  commission: bigint;
  ref: string;
  active: boolean;
}

export interface ContractConfig {
  owner: string;
  joinTokenBusd: string;
  rewardToken: string;
  treeAddress: string;
  countPlayers: bigint;
  rewardDaily: bigint;
  rewardRef: bigint;
  rewardJoin: bigint;
  rewardUsdtF1: bigint;
  rewardUsdtFn: bigint;
  feeClaim: bigint;
}

export interface PackageOption {
  amountUsd: number;
  badgeText?: string;
  badgeType?: 'new' | 'hot' | 'fire';
  variant: 'green' | 'yellow' | 'red';
  fullWidth?: boolean;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export type TxStatus =
  | 'idle'
  | 'checking'
  | 'approving'
  | 'donating'
  | 'registering'
  | 'claiming'
  | 'admin';

export type ActiveView = 'add-referrer' | 'dashboard';
