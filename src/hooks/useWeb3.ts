import { useCallback, useEffect, useRef, useState } from 'react';
import { ethers, BrowserProvider, Contract } from 'ethers';
import {
  BSC_CHAIN_HEX,
  BSC_CHAIN_ID,
  BSC_NETWORK_PARAMS,
  COINBASE_ABI,
  COINBASE_ADDRESS,
  DEFAULT_USDT_ADDRESS,
  ERC20_ABI,
  TREE_ABI,
} from '../contracts/coinbaseAbi';
import { ContractConfig, ContractUser, TxStatus } from '../types/dapp';
import { extractErrorMessage, isValidAddress } from '../utils/format';

interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
  isSafePal?: boolean;
  isMetaMask?: boolean;
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
    safepalProvider?: Eip1193Provider;
  }
}

function getInjectedProvider(): Eip1193Provider | null {
  if (typeof window === 'undefined') return null;
  return window.safepalProvider || window.ethereum || null;
}

export function useWeb3(
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void
) {
  const [account, setAccount] = useState<string>('');
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');

  const [usdtBalance, setUsdtBalance] = useState<bigint>(0n);
  const [usdtDecimals, setUsdtDecimals] = useState<number>(18);
  const [usdtAllowance, setUsdtAllowance] = useState<bigint>(0n);
  const [rewardBalance, setRewardBalance] = useState<bigint>(0n);

  const [contractConfig, setContractConfig] = useState<ContractConfig | null>(null);
  const [coinbaseUser, setCoinbaseUser] = useState<ContractUser | null>(null);
  const [treeUser, setTreeUser] = useState<ContractUser | null>(null);

  const accountRef = useRef<string>('');
  accountRef.current = account;

  const isCorrectChain = chainId === BSC_CHAIN_ID;
  const isOwner =
    Boolean(account) &&
    Boolean(contractConfig?.owner) &&
    account.toLowerCase() === contractConfig!.owner.toLowerCase();

  const switchToBsc = useCallback(async (provider: Eip1193Provider): Promise<boolean> => {
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BSC_CHAIN_HEX }],
      });
      return true;
    } catch (switchErr: unknown) {
      const code = (switchErr as { code?: number })?.code;
      if (code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [BSC_NETWORK_PARAMS],
          });
          return true;
        } catch (addErr) {
          onNotify('error', 'Network Error', extractErrorMessage(addErr));
          return false;
        }
      }
      onNotify('error', 'Please switch to BNB Smart Chain', extractErrorMessage(switchErr));
      return false;
    }
  }, [onNotify]);

  const refreshData = useCallback(
    async (targetAccount?: string) => {
      const injected = getInjectedProvider();
      const activeAccount = targetAccount || account;
      if (!injected || !activeAccount) return;

      try {
        const provider = new BrowserProvider(injected);
        const network = await provider.getNetwork();
        const currentChain = Number(network.chainId);
        setChainId(currentChain);

        if (currentChain !== BSC_CHAIN_ID) return;

        const coinbase = new Contract(COINBASE_ADDRESS, COINBASE_ABI, provider);

        const [
          ownerAddr,
          joinTokenAddr,
          rewardTokenAddr,
          treeAddr,
          countPlayers,
          rewardDaily,
          rewardRef,
          rewardJoin,
          rewardUsdtF1,
          rewardUsdtFn,
          feeClaim,
          cbUserRaw,
        ] = await Promise.all([
          coinbase.owner(),
          coinbase._joinTokenBusd(),
          coinbase._rewaedtoken(),
          coinbase._tree(),
          coinbase.countPlayers(),
          coinbase.rewardDaily(),
          coinbase.rewardRef(),
          coinbase.rewardJoin(),
          coinbase.rewardUsdtF1(),
          coinbase.rewardUsdtFn(),
          coinbase.feeClaim(),
          coinbase._users(activeAccount),
        ]);

        setContractConfig({
          owner: ownerAddr,
          joinTokenBusd: joinTokenAddr,
          rewardToken: rewardTokenAddr,
          treeAddress: treeAddr,
          countPlayers,
          rewardDaily,
          rewardRef,
          rewardJoin,
          rewardUsdtF1,
          rewardUsdtFn,
          feeClaim,
        });

        setCoinbaseUser({
          userAddress: cbUserRaw[0],
          timestamp: cbUserRaw[1],
          timestampReward: cbUserRaw[2],
          directSales: cbUserRaw[3],
          commission: cbUserRaw[4],
          ref: cbUserRaw[5],
          active: cbUserRaw[6],
        });

        const usdtAddress =
          joinTokenAddr && joinTokenAddr !== ethers.ZeroAddress
            ? joinTokenAddr
            : DEFAULT_USDT_ADDRESS;
        const usdt = new Contract(usdtAddress, ERC20_ABI, provider);

        const [bal, dec, allow] = await Promise.all([
          usdt.balanceOf(activeAccount),
          usdt.decimals().catch(() => 18),
          usdt.allowance(activeAccount, COINBASE_ADDRESS),
        ]);

        setUsdtBalance(bal);
        setUsdtDecimals(Number(dec));
        setUsdtAllowance(allow);

        if (rewardTokenAddr && rewardTokenAddr !== ethers.ZeroAddress) {
          const rewardToken = new Contract(rewardTokenAddr, ERC20_ABI, provider);
          const rewBal = await rewardToken.balanceOf(activeAccount).catch(() => 0n);
          setRewardBalance(rewBal);
        }

        if (treeAddr && treeAddr !== ethers.ZeroAddress) {
          try {
            const treeContract = new Contract(treeAddr, TREE_ABI, provider);
            const tUserRaw = await treeContract._users(activeAccount);
            setTreeUser({
              userAddress: tUserRaw[0],
              timestamp: tUserRaw[1],
              timestampReward: tUserRaw[2],
              directSales: tUserRaw[3],
              commission: tUserRaw[4],
              ref: tUserRaw[5],
              active: tUserRaw[6],
            });
          } catch {
            setTreeUser(null);
          }
        }
      } catch (err) {
        console.error('Failed to refresh contract data:', err);
      }
    },
    [account]
  );

  const connectWallet = useCallback(async () => {
    const injected = getInjectedProvider();
    if (!injected) {
      onNotify(
        'error',
        'Wallet Not Found',
        'Please open this DApp inside SafePal Wallet or install an EVM wallet extension.'
      );
      return null;
    }

    setIsConnecting(true);
    try {
      const accounts = (await injected.request({
        method: 'eth_requestAccounts',
      })) as string[];

      if (!accounts || accounts.length === 0) {
        onNotify('error', 'Connection Cancelled', 'No wallet account was selected.');
        return null;
      }

      const selected = ethers.getAddress(accounts[0]);
      setAccount(selected);

      const switched = await switchToBsc(injected);
      if (switched) {
        await refreshData(selected);
      }
      return selected;
    } catch (err) {
      onNotify('error', 'Wallet Connection Failed', extractErrorMessage(err));
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [onNotify, refreshData, switchToBsc]);

  useEffect(() => {
    const injected = getInjectedProvider();
    if (!injected) return;

    // Auto-check existing connection without prompting
    injected
      .request({ method: 'eth_accounts' })
      .then((res) => {
        const accounts = res as string[];
        if (accounts && accounts.length > 0) {
          const addr = ethers.getAddress(accounts[0]);
          setAccount(addr);
          refreshData(addr);
        }
      })
      .catch(() => {});

    const handleAccountsChanged = (args: unknown) => {
      const accounts = args as string[];
      if (!accounts || accounts.length === 0) {
        setAccount('');
        setCoinbaseUser(null);
        setTreeUser(null);
        setUsdtBalance(0n);
      } else {
        const addr = ethers.getAddress(accounts[0]);
        setAccount(addr);
        refreshData(addr);
      }
    };

    const handleChainChanged = (hexChain: unknown) => {
      const nextChain = parseInt(String(hexChain), 16);
      setChainId(Number.isNaN(nextChain) ? null : nextChain);
      if (accountRef.current) refreshData(accountRef.current);
    };

    injected.on?.('accountsChanged', handleAccountsChanged);
    injected.on?.('chainChanged', handleChainChanged);

    return () => {
      injected.removeListener?.('accountsChanged', handleAccountsChanged);
      injected.removeListener?.('chainChanged', handleChainChanged);
    };
  }, [refreshData]);

  const registerReferrer = useCallback(
    async (refAddress: string): Promise<boolean> => {
      if (!isValidAddress(refAddress)) {
        onNotify('error', 'Invalid Referrer Address', 'Please enter a valid BSC address.');
        return false;
      }

      const injected = getInjectedProvider();
      if (!injected) {
        onNotify('error', 'Wallet Not Connected', 'Please connect SafePal or MetaMask first.');
        return false;
      }

      let active = account;
      if (!active) {
        const connected = await connectWallet();
        if (!connected) return false;
        active = connected;
      }

      if (active.toLowerCase() === refAddress.trim().toLowerCase()) {
        onNotify('error', 'Invalid Referrer', 'You cannot refer your own wallet address.');
        return false;
      }

      if (!(await switchToBsc(injected))) return false;

      setTxStatus('registering');
      try {
        const provider = new BrowserProvider(injected);
        const signer = await provider.getSigner();
        const coinbase = new Contract(COINBASE_ADDRESS, COINBASE_ABI, provider);
        const treeAddr: string = contractConfig?.treeAddress || (await coinbase._tree());

        if (!treeAddr || treeAddr === ethers.ZeroAddress) {
          onNotify('error', 'Tree Contract Not Found', 'Referrer tree address is not configured.');
          return false;
        }

        const treeContract = new Contract(treeAddr, TREE_ABI, signer);
        const normalizedRef = ethers.getAddress(refAddress.trim());

        // Try standard tree registration entrypoints via staticCall before sending
        let methodToCall: 'addRef' | 'register' | 'join' | null = null;
        for (const fn of ['addRef', 'register', 'join'] as const) {
          try {
            await treeContract[fn].staticCall(normalizedRef);
            methodToCall = fn;
            break;
          } catch {
            // Try next candidate
          }
        }

        if (!methodToCall) {
          // Fallback to addRef so the user still gets the wallet prompt if staticCall reverted due to state
          methodToCall = 'addRef';
        }

        const tx = await treeContract[methodToCall](normalizedRef);
        await tx.wait();
        onNotify('success', 'Success', 'Referrer confirmed on-chain.');
        await refreshData(active);
        return true;
      } catch (err) {
        onNotify('error', 'Referrer Registration Failed', extractErrorMessage(err));
        return false;
      } finally {
        setTxStatus('idle');
      }
    },
    [account, connectWallet, contractConfig?.treeAddress, onNotify, refreshData, switchToBsc]
  );

  const activatePackage = useCallback(
    async (amountUsd: number): Promise<boolean> => {
      if (amountUsd < 150) {
        onNotify('error', 'Minimum Amount Required', 'Contract requires minimum 150 USDT (BEP20).');
        return false;
      }

      const injected = getInjectedProvider();
      if (!injected) {
        onNotify('error', 'Wallet Not Found', 'Please open inside SafePal Wallet.');
        return false;
      }

      let active = account;
      if (!active) {
        const connected = await connectWallet();
        if (!connected) return false;
        active = connected;
      }

      if (!(await switchToBsc(injected))) return false;

      setTxStatus('checking');
      try {
        const provider = new BrowserProvider(injected);
        const signer = await provider.getSigner();
        const coinbase = new Contract(COINBASE_ADDRESS, COINBASE_ABI, signer);

        const joinTokenAddr =
          contractConfig?.joinTokenBusd && contractConfig.joinTokenBusd !== ethers.ZeroAddress
            ? contractConfig.joinTokenBusd
            : await coinbase._joinTokenBusd();

        const usdt = new Contract(joinTokenAddr, ERC20_ABI, signer);
        const decimals = Number(await usdt.decimals().catch(() => 18));
        const amountWei = ethers.parseUnits(amountUsd.toString(), decimals);

        const currentBal: bigint = await usdt.balanceOf(active);
        if (currentBal < amountWei) {
          onNotify(
            'error',
            'Insufficient USDT Balance',
            `You need ${amountUsd} USDT (BEP20) to activate this package.`
          );
          return false;
        }

        const currentAllowance: bigint = await usdt.allowance(active, COINBASE_ADDRESS);
        if (currentAllowance < amountWei) {
          setTxStatus('approving');
          const approveTx = await usdt.approve(COINBASE_ADDRESS, amountWei);
          await approveTx.wait();
        }

        setTxStatus('donating');
        const donateTx = await coinbase.donate(amountWei);
        await donateTx.wait();

        onNotify('success', 'Success', `Activated $${amountUsd} package successfully.`);
        await refreshData(active);
        return true;
      } catch (err) {
        onNotify('error', 'Transaction Failed', extractErrorMessage(err));
        return false;
      } finally {
        setTxStatus('idle');
      }
    },
    [account, connectWallet, contractConfig?.joinTokenBusd, onNotify, refreshData, switchToBsc]
  );

  const claimDailyReward = useCallback(async (): Promise<boolean> => {
    const injected = getInjectedProvider();
    if (!injected || !account) {
      await connectWallet();
      return false;
    }

    if (!(await switchToBsc(injected))) return false;

    setTxStatus('claiming');
    try {
      const provider = new BrowserProvider(injected);
      const signer = await provider.getSigner();
      const treeAddr = contractConfig?.treeAddress;
      if (!treeAddr || treeAddr === ethers.ZeroAddress) {
        onNotify('info', 'Claim Info', 'Daily claim is handled by the Tree contract.');
        return false;
      }

      const treeContract = new Contract(treeAddr, TREE_ABI, signer);
      const fee = contractConfig?.feeClaim ?? ethers.parseEther('0.00089');
      const tx = await treeContract.claim({ value: fee });
      await tx.wait();
      onNotify('success', 'Success', 'Daily CB reward claimed.');
      await refreshData(account);
      return true;
    } catch (err) {
      onNotify('error', 'Claim Failed', extractErrorMessage(err));
      return false;
    } finally {
      setTxStatus('idle');
    }
  }, [account, connectWallet, contractConfig?.feeClaim, contractConfig?.treeAddress, onNotify, refreshData, switchToBsc]);

  // Owner functions matching Coinbase ABI
  const runOwnerAction = useCallback(
    async (action: () => Promise<ethers.ContractTransactionResponse>, successMsg: string) => {
      setTxStatus('admin');
      try {
        const tx = await action();
        await tx.wait();
        onNotify('success', 'Success', successMsg);
        await refreshData(account);
        return true;
      } catch (err) {
        onNotify('error', 'Admin Action Failed', extractErrorMessage(err));
        return false;
      } finally {
        setTxStatus('idle');
      }
    },
    [account, onNotify, refreshData]
  );

  const getCoinbaseSignerContract = useCallback(async () => {
    const injected = getInjectedProvider();
    if (!injected) throw new Error('Wallet not found');
    const provider = new BrowserProvider(injected);
    const signer = await provider.getSigner();
    return new Contract(COINBASE_ADDRESS, COINBASE_ABI, signer);
  }, []);

  return {
    account,
    chainId,
    isCorrectChain,
    isConnecting,
    isOwner,
    txStatus,
    usdtBalance,
    usdtDecimals,
    usdtAllowance,
    rewardBalance,
    contractConfig,
    coinbaseUser,
    treeUser,
    connectWallet,
    refreshData,
    registerReferrer,
    activatePackage,
    claimDailyReward,
    runOwnerAction,
    getCoinbaseSignerContract,
  };
}
