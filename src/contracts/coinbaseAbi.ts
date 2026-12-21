export const COINBASE_ADDRESS = '0xd8d3ef5572423a0717e7714c8d09a5410c061c02';

export const DEFAULT_USDT_ADDRESS = '0x55d398326f99059ff775485246999027b3197955';

export const BSC_CHAIN_ID = 56;
export const BSC_CHAIN_HEX = '0x38';

export const BSC_NETWORK_PARAMS = {
  chainId: BSC_CHAIN_HEX,
  chainName: 'BNB Smart Chain Mainnet',
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18,
  },
  rpcUrls: ['https://bsc-dataseed.binance.org/'],
  blockExplorerUrls: ['https://bscscan.com/'],
};

export const COINBASE_ABI = [
  {
    inputs: [
      { internalType: 'address', name: '__tree', type: 'address' },
      { internalType: 'address', name: 'joinTokenBusd', type: 'address' },
      { internalType: 'address', name: 'rewaedtoken', type: 'address' },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'previousOwner', type: 'address' },
      { indexed: true, internalType: 'address', name: 'newOwner', type: 'address' },
    ],
    name: 'OwnershipTransferred',
    type: 'event',
  },
  {
    inputs: [],
    name: '_joinTokenBusd',
    outputs: [{ internalType: 'contract IERC20Mintable', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: '_rewaedtoken',
    outputs: [{ internalType: 'contract IERC20Mintable', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: '_tree',
    outputs: [{ internalType: 'contract IERC20Mintable', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: '', type: 'address' }],
    name: '_users',
    outputs: [
      { internalType: 'address', name: 'userAddress', type: 'address' },
      { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
      { internalType: 'uint256', name: 'timestampReward', type: 'uint256' },
      { internalType: 'uint256', name: 'directSales', type: 'uint256' },
      { internalType: 'uint256', name: 'commission', type: 'uint256' },
      { internalType: 'address', name: 'ref', type: 'address' },
      { internalType: 'bool', name: 'active', type: 'bool' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'rewardDaily_', type: 'uint256' },
      { internalType: 'uint256', name: 'rewardRef_', type: 'uint256' },
      { internalType: 'uint256', name: 'rewardJoin_', type: 'uint256' },
      { internalType: 'uint256', name: 'rewardUsdtF1_', type: 'uint256' },
      { internalType: 'uint256', name: 'rewardUsdtFn_', type: 'uint256' },
      { internalType: 'uint256', name: 'feeClaim_', type: 'uint256' },
    ],
    name: 'configsUm',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'countPlayers',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'amount', type: 'uint256' }],
    name: 'donate',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'contract IERC20', name: 'tokens', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'end',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'contract IERC20', name: 'tokens', type: 'address' }],
    name: 'ended',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'feeClaim',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'owner',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'renounceOwnership',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'rewardDaily',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'rewardJoin',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'rewardRef',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'rewardUsdtF1',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'rewardUsdtFn',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'newOwner', type: 'address' }],
    name: 'transferOwnership',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'withdrawCoin',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 value) returns (bool)',
] as const;

export const TREE_ABI = [
  'function _users(address) view returns (address userAddress, uint256 timestamp, uint256 timestampReward, uint256 directSales, uint256 commission, address ref, bool active)',
  'function addRef(address ref) external',
  'function register(address ref) external',
  'function join(address ref) external',
  'function claim() external payable',
] as const;
