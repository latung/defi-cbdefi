import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { X, Loader2 } from 'lucide-react';
import { ContractConfig, TxStatus } from '../types/dapp';

interface OwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  contractConfig: ContractConfig | null;
  txStatus: TxStatus;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
  getCoinbaseSignerContract: () => Promise<ethers.Contract>;
  runOwnerAction: (
    action: () => Promise<ethers.ContractTransactionResponse>,
    successMsg: string
  ) => Promise<boolean>;
}

export const OwnerModal: React.FC<OwnerModalProps> = ({
  isOpen,
  onClose,
  contractConfig,
  txStatus,
  onNotify,
  getCoinbaseSignerContract,
  runOwnerAction,
}) => {
  const [rewardDaily, setRewardDaily] = useState('10');
  const [rewardRef, setRewardRef] = useState('5');
  const [rewardJoin, setRewardJoin] = useState('200');
  const [rewardUsdtF1, setRewardUsdtF1] = useState('35');
  const [rewardUsdtFn, setRewardUsdtFn] = useState('6');
  const [feeClaim, setFeeClaim] = useState('0.00089');
  const [tokenAddress, setTokenAddress] = useState('');
  const [tokenAmount, setTokenAmount] = useState('150');
  const [newOwner, setNewOwner] = useState('');

  useEffect(() => {
    if (!isOpen || !contractConfig) return;
    setRewardDaily(ethers.formatEther(contractConfig.rewardDaily));
    setRewardRef(ethers.formatEther(contractConfig.rewardRef));
    setRewardJoin(ethers.formatEther(contractConfig.rewardJoin));
    setRewardUsdtF1(ethers.formatEther(contractConfig.rewardUsdtF1));
    setRewardUsdtFn(ethers.formatEther(contractConfig.rewardUsdtFn));
    setFeeClaim(ethers.formatEther(contractConfig.feeClaim));
    setTokenAddress(contractConfig.joinTokenBusd || '');
  }, [isOpen, contractConfig]);

  if (!isOpen) return null;

  const isBusy = txStatus === 'admin';

  const handleSaveConfigs = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const args = [
        ethers.parseEther(rewardDaily),
        ethers.parseEther(rewardRef),
        ethers.parseEther(rewardJoin),
        ethers.parseEther(rewardUsdtF1),
        ethers.parseEther(rewardUsdtFn),
        ethers.parseEther(feeClaim),
      ] as const;
      const contract = await getCoinbaseSignerContract();
      await runOwnerAction(
        () => contract.configsUm(...args),
        'Contract configurations updated.'
      );
    } catch {
      onNotify('error', 'Invalid Input', 'Please enter valid numeric values for all fields.');
    }
  };

  const handleWithdrawCoin = async () => {
    const contract = await getCoinbaseSignerContract();
    await runOwnerAction(() => contract.withdrawCoin(), 'BNB withdrawn to owner.');
  };

  const handleWithdrawAllTokens = async () => {
    if (!ethers.isAddress(tokenAddress)) {
      onNotify('error', 'Invalid Address', 'Please enter a valid ERC20 token address.');
      return;
    }
    const contract = await getCoinbaseSignerContract();
    await runOwnerAction(
      () => contract.ended(tokenAddress),
      'All token balance withdrawn to owner.'
    );
  };

  const handleWithdrawTokenAmount = async () => {
    if (!ethers.isAddress(tokenAddress)) {
      onNotify('error', 'Invalid Address', 'Please enter a valid ERC20 token address.');
      return;
    }
    try {
      const parsedAmount = ethers.parseEther(tokenAmount);
      const contract = await getCoinbaseSignerContract();
      await runOwnerAction(
        () => contract.end(tokenAddress, parsedAmount),
        'Token amount withdrawn to owner.'
      );
    } catch {
      onNotify('error', 'Invalid Amount', 'Please enter a valid numeric token amount.');
    }
  };

  const handleTransferOwnership = async () => {
    if (!ethers.isAddress(newOwner)) {
      onNotify('error', 'Invalid Address', 'Please enter a valid new owner address.');
      return;
    }
    const contract = await getCoinbaseSignerContract();
    await runOwnerAction(
      () => contract.transferOwnership(newOwner),
      'Ownership transferred.'
    );
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Contract Owner Panel</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSaveConfigs} className="owner-form">
          <div className="owner-grid">
            <label>
              <span>Reward Daily</span>
              <input value={rewardDaily} onChange={(e) => setRewardDaily(e.target.value)} />
            </label>
            <label>
              <span>Reward Ref</span>
              <input value={rewardRef} onChange={(e) => setRewardRef(e.target.value)} />
            </label>
            <label>
              <span>Reward Join</span>
              <input value={rewardJoin} onChange={(e) => setRewardJoin(e.target.value)} />
            </label>
            <label>
              <span>Reward USDT F1</span>
              <input value={rewardUsdtF1} onChange={(e) => setRewardUsdtF1(e.target.value)} />
            </label>
            <label>
              <span>Reward USDT Fn</span>
              <input value={rewardUsdtFn} onChange={(e) => setRewardUsdtFn(e.target.value)} />
            </label>
            <label>
              <span>Fee Claim (BNB)</span>
              <input value={feeClaim} onChange={(e) => setFeeClaim(e.target.value)} />
            </label>
          </div>
          <button type="submit" className="btn-owner-submit" disabled={isBusy}>
            {isBusy ? <Loader2 size={15} className="spin" /> : 'Update configsUm'}
          </button>
        </form>

        <div className="owner-divider" />

        <div className="owner-section">
          <label>
            <span>ERC20 Token Address</span>
            <input
              value={tokenAddress}
              onChange={(e) => setTokenAddress(e.target.value)}
              placeholder="0x..."
            />
          </label>
          <div className="owner-inline">
            <input
              value={tokenAmount}
              onChange={(e) => setTokenAmount(e.target.value)}
              placeholder="Amount"
            />
            <button type="button" onClick={handleWithdrawTokenAmount} disabled={isBusy}>
              end(amount)
            </button>
            <button type="button" onClick={handleWithdrawAllTokens} disabled={isBusy}>
              ended(all)
            </button>
          </div>
          <button
            type="button"
            className="btn-owner-secondary"
            onClick={handleWithdrawCoin}
            disabled={isBusy}
          >
            withdrawCoin (BNB)
          </button>
        </div>

        <div className="owner-divider" />

        <div className="owner-section">
          <label>
            <span>Transfer Ownership</span>
            <div className="owner-inline">
              <input
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="New owner 0x..."
              />
              <button type="button" onClick={handleTransferOwnership} disabled={isBusy}>
                Transfer
              </button>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
};
