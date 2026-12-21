import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ContractConfig, ContractUser, TxStatus } from '../types/dapp';
import { formatTokenExact, formatTokenWhole } from '../utils/format';

interface CountdownTimerProps {
  timestampReward?: bigint;
}

const CountdownTimer: React.FC<CountdownTimerProps> = React.memo(({ timestampReward }) => {
  const [countdown, setCountdown] = useState({ hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    const updateTimer = () => {
      const lastReward = timestampReward ?? 0n;
      if (lastReward === 0n) {
        setCountdown({ hours: '00', minutes: '00', seconds: '00' });
        return;
      }
      const nextClaimSec = Number(lastReward) + 86400;
      const nowSec = Math.floor(Date.now() / 1000);
      const diff = Math.max(0, nextClaimSec - nowSec);
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      setCountdown({
        hours: String(h).padStart(2, '0'),
        minutes: String(m).padStart(2, '0'),
        seconds: String(s).padStart(2, '0'),
      });
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [timestampReward]);

  return (
    <div className="countdown-grid" aria-label="Claim countdown">
      <div className="countdown-col">
        <span className="countdown-num">{countdown.hours}</span>
        <span className="countdown-label">HOURS</span>
      </div>
      <span className="countdown-colon">:</span>
      <div className="countdown-col">
        <span className="countdown-num">{countdown.minutes}</span>
        <span className="countdown-label">MINUTES</span>
      </div>
      <span className="countdown-colon">:</span>
      <div className="countdown-col">
        <span className="countdown-num">{countdown.seconds}</span>
        <span className="countdown-label">SECONDS</span>
      </div>
    </div>
  );
});

CountdownTimer.displayName = 'CountdownTimer';

interface MysteryBoxSectionProps {
  account: string;
  usdtBalance: bigint;
  usdtDecimals: number;
  contractConfig: ContractConfig | null;
  coinbaseUser: ContractUser | null;
  txStatus: TxStatus;
  onClaimDaily: () => void;
  onDonateNow: () => void;
  onCopyLink: () => void;
}

export const MysteryBoxSection: React.FC<MysteryBoxSectionProps> = ({
  usdtBalance,
  usdtDecimals,
  contractConfig,
  coinbaseUser,
  txStatus,
  onClaimDaily,
  onDonateNow,
  onCopyLink,
}) => {
  const dailyRewardLabel = contractConfig
    ? formatTokenWhole(contractConfig.rewardDaily)
    : '10';
  const joinRewardLabel = contractConfig
    ? formatTokenWhole(contractConfig.rewardJoin)
    : '200';
  const refRewardLabel = contractConfig
    ? formatTokenWhole(contractConfig.rewardRef)
    : '5';
  const walletBalanceLabel = formatTokenExact(usdtBalance, usdtDecimals, 2);

  const isBusy = txStatus !== 'idle';
  const isClaiming = txStatus === 'claiming';
  const isDonating = txStatus === 'donating' || txStatus === 'approving' || txStatus === 'checking';

  return (
    <section className="mystery-section">
      <div className="mystery-pill">Mystery Box Peace NFT</div>

      <CountdownTimer timestampReward={coinbaseUser?.timestampReward} />

      <button
        type="button"
        className="btn-claim-pill"
        onClick={onClaimDaily}
        disabled={isBusy}
      >
        {isClaiming ? (
          <span className="btn-loading-inner">
            <Loader2 size={15} className="spin" />
            <span>Claiming...</span>
          </span>
        ) : (
          `Claim ${dailyRewardLabel} CB`
        )}
      </button>

      <h2 className="journey-heading">The first step in your peaceful journey!</h2>

      <div className="charity-block">
        <p className="charity-label">Charity Donation Amount</p>
        <div className="charity-amount">100$</div>

        <div className="reward-info-pill">
          Receive a reward of {joinRewardLabel} CB
        </div>
        <div className="reward-info-pill">
          Earn {refRewardLabel} CB for referral donation
        </div>

        <p className="wallet-balance-label">Your Wallet Balance:</p>
        <p className="wallet-balance-value">{walletBalanceLabel} USDT</p>

        <div className="charity-actions">
          <button
            type="button"
            className="btn-donate-now"
            onClick={onDonateNow}
            disabled={isBusy}
          >
            {isDonating ? (
              <span className="btn-loading-inner">
                <Loader2 size={16} className="spin" />
                <span>Processing...</span>
              </span>
            ) : (
              'Donate Now!'
            )}
          </button>

          <button type="button" className="btn-copy-link" onClick={onCopyLink}>
            Copy Link
          </button>
        </div>
      </div>

      <div className="app-preview-row" aria-hidden="true">
        <div className="phone-mockup">
          <div className="phone-status">9:41</div>
          <div className="phone-balance-title">My Balance</div>
          <div className="phone-balance-num">$12,345.67</div>
          <div className="phone-chart-line" />
          <div className="phone-asset-row">
            <span>BTC</span>
            <span>$64,200</span>
          </div>
          <div className="phone-asset-row">
            <span>ETH</span>
            <span>$3,180</span>
          </div>
        </div>
        <div className="phone-mockup">
          <div className="phone-status">9:41</div>
          <div className="phone-balance-title">Overview</div>
          <div className="phone-balance-num">$12,345.67</div>
          <div className="phone-chart-line" />
          <div className="phone-asset-row">
            <span>USDT</span>
            <span>$150.00</span>
          </div>
          <div className="phone-asset-row">
            <span>BNB</span>
            <span>$615.60</span>
          </div>
        </div>
      </div>
    </section>
  );
};
