import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { AddReferrerCard } from './components/AddReferrerCard';
import { AffiliateProgramCard } from './components/AffiliateProgramCard';
import { MysteryBoxSection } from './components/MysteryBoxSection';
import { Toast } from './components/Toast';
import { OwnerModal } from './components/OwnerModal';
import { useWeb3 } from './hooks/useWeb3';
import { ActiveView, ToastMessage } from './types/dapp';
import { buildReferralLink, parseRefFromUrl } from './utils/format';

export function App() {
  const initialRef = parseRefFromUrl();
  const isLoginRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.includes('/login') || Boolean(initialRef));

  const [activeView, setActiveView] = useState<ActiveView>(
    isLoginRoute ? 'add-referrer' : 'dashboard'
  );
  const [referrerInput, setReferrerInput] = useState<string>(initialRef);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback(
    (type: 'success' | 'error' | 'info', title: string, description?: string) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), type, title, description });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const {
    account,
    isConnecting,
    isOwner,
    txStatus,
    usdtBalance,
    usdtDecimals,
    contractConfig,
    coinbaseUser,
    connectWallet,
    registerReferrer,
    activatePackage,
    claimDailyReward,
    runOwnerAction,
    getCoinbaseSignerContract,
  } = useWeb3(notify);

  const handleConfirmReferrer = async () => {
    const ok = await registerReferrer(referrerInput);
    if (ok) {
      setActiveView('dashboard');
    }
  };

  const handleContinuePackage = async () => {
    if (selectedAmount === null) return;
    await activatePackage(selectedAmount);
  };

  const handleDonateNow = async () => {
    const targetAmount = selectedAmount ?? 150;
    await activatePackage(targetAmount);
  };

  const handleCopyLink = async () => {
    if (!account) {
      const connected = await connectWallet();
      if (!connected) return;
      const link = buildReferralLink(connected);
      await navigator.clipboard.writeText(link).catch(() => {});
      notify('success', 'Success', 'Referral link copied to clipboard.');
      return;
    }
    const link = buildReferralLink(account);
    try {
      await navigator.clipboard.writeText(link);
      notify('success', 'Success', 'Referral link copied to clipboard.');
    } catch {
      notify('info', 'Referral Link', link);
    }
  };

  return (
    <div className="app-shell">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {activeView === 'dashboard' && (
        <Header
          account={account}
          isConnecting={isConnecting}
          isOwner={isOwner}
          showAddReferrerBtn={true}
          onOpenAddReferrer={() => setActiveView('add-referrer')}
          onConnectWallet={connectWallet}
          onOpenOwnerModal={() => setIsOwnerModalOpen(true)}
          onLogoClick={() => setActiveView('dashboard')}
        />
      )}

      <main className="main-content">
        {activeView === 'add-referrer' ? (
          <AddReferrerCard
            referrerInput={referrerInput}
            onReferrerChange={setReferrerInput}
            account={account}
            isConnecting={isConnecting}
            txStatus={txStatus}
            onBack={() => setActiveView('dashboard')}
            onConnectWallet={connectWallet}
            onConfirm={handleConfirmReferrer}
          />
        ) : (
          <div className="dashboard-stack">
            <AffiliateProgramCard
              selectedAmount={selectedAmount}
              onSelectAmount={setSelectedAmount}
              usdtBalance={usdtBalance}
              usdtDecimals={usdtDecimals}
              txStatus={txStatus}
              onContinue={handleContinuePackage}
            />

            <MysteryBoxSection
              account={account}
              usdtBalance={usdtBalance}
              usdtDecimals={usdtDecimals}
              contractConfig={contractConfig}
              coinbaseUser={coinbaseUser}
              txStatus={txStatus}
              onClaimDaily={claimDailyReward}
              onDonateNow={handleDonateNow}
              onCopyLink={handleCopyLink}
            />
          </div>
        )}
      </main>

      <OwnerModal
        isOpen={isOwnerModalOpen}
        onClose={() => setIsOwnerModalOpen(false)}
        contractConfig={contractConfig}
        txStatus={txStatus}
        onNotify={notify}
        getCoinbaseSignerContract={getCoinbaseSignerContract}
        runOwnerAction={runOwnerAction}
      />
    </div>
  );
}

export default App;
