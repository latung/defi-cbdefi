import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { shortenAddress } from '../utils/format';

interface HeaderProps {
  account: string;
  isConnecting: boolean;
  isOwner: boolean;
  showAddReferrerBtn: boolean;
  onOpenAddReferrer: () => void;
  onConnectWallet: () => void;
  onOpenOwnerModal: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  account,
  isConnecting,
  isOwner,
  showAddReferrerBtn,
  onOpenAddReferrer,
  onConnectWallet,
  onOpenOwnerModal,
  onLogoClick,
}) => {
  return (
    <header className="top-header">
      <div className="header-inner">
        <button type="button" className="brand-logo" onClick={onLogoClick}>
          CB
        </button>

        <div className="header-actions">
          {isOwner && (
            <button
              type="button"
              className="btn-pill btn-owner"
              onClick={onOpenOwnerModal}
              title="Contract Owner Panel"
            >
              <ShieldCheck size={14} />
              <span>Owner</span>
            </button>
          )}

          {showAddReferrerBtn && (
            <button
              type="button"
              className="btn-pill btn-primary-pill"
              onClick={onOpenAddReferrer}
            >
              Add Referrer
            </button>
          )}

          <button
            type="button"
            className="btn-pill btn-primary-pill"
            onClick={onConnectWallet}
            disabled={isConnecting}
          >
            {isConnecting
              ? 'Connecting...'
              : account
                ? shortenAddress(account)
                : 'Connect Wallet'}
          </button>
        </div>
      </div>
    </header>
  );
};
