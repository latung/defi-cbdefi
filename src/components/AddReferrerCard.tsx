import React from 'react';
import { Loader2 } from 'lucide-react';
import { TxStatus } from '../types/dapp';

interface AddReferrerCardProps {
  referrerInput: string;
  onReferrerChange: (val: string) => void;
  account: string;
  isConnecting: boolean;
  txStatus: TxStatus;
  onBack: () => void;
  onConnectWallet: () => void;
  onConfirm: () => void;
}

export const AddReferrerCard: React.FC<AddReferrerCardProps> = ({
  referrerInput,
  onReferrerChange,
  account,
  isConnecting,
  txStatus,
  onBack,
  onConnectWallet,
  onConfirm,
}) => {
  const isRegistering = txStatus === 'registering';

  return (
    <div className="card-container add-ref-wrapper">
      <div className="card add-ref-card">
        <h2 className="add-ref-title">Add Referrer</h2>

        <div className="add-ref-input-box">
          <input
            type="text"
            className="add-ref-input"
            placeholder="0x..."
            value={referrerInput}
            onChange={(e) => onReferrerChange(e.target.value)}
            disabled={isRegistering}
            spellCheck={false}
          />
        </div>

        <div className="add-ref-actions">
          <button
            type="button"
            className="btn-ref-action"
            onClick={onBack}
            disabled={isRegistering}
          >
            Back
          </button>

          <button
            type="button"
            className="btn-ref-action"
            onClick={onConnectWallet}
            disabled={isConnecting || isRegistering}
          >
            {isConnecting ? (
              <Loader2 size={16} className="spin" />
            ) : account ? (
              'Connected'
            ) : (
              'Connect Wallet'
            )}
          </button>

          <button
            type="button"
            className="btn-ref-action"
            onClick={onConfirm}
            disabled={isRegistering}
          >
            {isRegistering ? <Loader2 size={16} className="spin" /> : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};
