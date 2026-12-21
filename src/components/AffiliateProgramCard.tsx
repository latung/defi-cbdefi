import React from 'react';
import { Flame, Loader2 } from 'lucide-react';
import { PackageOption, TxStatus } from '../types/dapp';
import { formatTokenWhole } from '../utils/format';

const PACKAGES: PackageOption[] = [
  { amountUsd: 150, badgeText: 'NEW', badgeType: 'new', variant: 'green' },
  { amountUsd: 1500, badgeText: 'HOT', badgeType: 'hot', variant: 'yellow' },
  { amountUsd: 3000, badgeType: 'fire', variant: 'red', fullWidth: true },
];

interface AffiliateProgramCardProps {
  selectedAmount: number | null;
  onSelectAmount: (amount: number) => void;
  usdtBalance: bigint;
  usdtDecimals: number;
  txStatus: TxStatus;
  onContinue: () => void;
}

export const AffiliateProgramCard: React.FC<AffiliateProgramCardProps> = ({
  selectedAmount,
  onSelectAmount,
  usdtBalance,
  usdtDecimals,
  txStatus,
  onContinue,
}) => {
  const isBusy =
    txStatus === 'checking' || txStatus === 'approving' || txStatus === 'donating';

  const balanceDisplay = formatTokenWhole(usdtBalance, usdtDecimals);

  const getButtonLabel = () => {
    if (txStatus === 'checking') return 'Checking...';
    if (txStatus === 'approving') return 'Approving USDT...';
    if (txStatus === 'donating') return 'Confirming...';
    return 'Continue';
  };

  return (
    <section className="card affiliate-card">
      <h1 className="affiliate-title">Affiliate Program</h1>
      <p className="affiliate-subtitle">Choose your package to begin</p>

      <div className="packages-grid">
        {PACKAGES.map((pkg) => {
          const isSelected = selectedAmount === pkg.amountUsd;
          return (
            <button
              key={pkg.amountUsd}
              type="button"
              onClick={() => onSelectAmount(pkg.amountUsd)}
              disabled={isBusy}
              className={[
                'package-box',
                `package-${pkg.variant}`,
                pkg.fullWidth ? 'package-full' : '',
                isSelected ? 'package-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {pkg.badgeType === 'new' && (
                <span className="pkg-badge pkg-badge-new">{pkg.badgeText}</span>
              )}
              {pkg.badgeType === 'hot' && (
                <span className="pkg-badge pkg-badge-hot">{pkg.badgeText}</span>
              )}
              {pkg.badgeType === 'fire' && (
                <span className="pkg-badge pkg-badge-fire" aria-label="Popular">
                  <Flame size={14} fill="currentColor" />
                </span>
              )}
              <span className="package-price">${pkg.amountUsd}</span>
            </button>
          );
        })}
      </div>

      {selectedAmount !== null && (
        <div className="selection-summary">
          <p className="summary-line">
            Your selected: <strong>${selectedAmount}</strong>
          </p>
          <p className="summary-line">
            Your balance: <strong>${balanceDisplay}</strong>
          </p>

          <button
            type="button"
            className="btn-continue"
            onClick={onContinue}
            disabled={isBusy}
          >
            {isBusy ? (
              <span className="btn-loading-inner">
                <Loader2 size={18} className="spin" />
                <span>{getButtonLabel()}</span>
              </span>
            ) : (
              'Continue'
            )}
          </button>
        </div>
      )}
    </section>
  );
};
