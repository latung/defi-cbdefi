import { ethers } from 'ethers';

export function shortenAddress(address: string, startChars = 6, endChars = 4): string {
  if (!address || address.length < startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
}

export function formatTokenWhole(wei: bigint, decimals = 18): string {
  const formatted = ethers.formatUnits(wei, decimals);
  const num = Number(formatted);
  if (Number.isNaN(num)) return '0';
  if (Number.isInteger(num)) return num.toString();
  return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function formatTokenExact(wei: bigint, decimals = 18, maxDecimals = 4): string {
  const formatted = ethers.formatUnits(wei, decimals);
  const num = Number(formatted);
  if (Number.isNaN(num)) return '0';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function parseRefFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('ref') || params.get('r') || '';
  return ref.trim();
}

export function buildReferralLink(address: string): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/login?ref=${address}`;
}

export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address.trim());
  } catch {
    return false;
  }
}

export function extractErrorMessage(err: unknown): string {
  if (!err) return 'Unknown error occurred';
  if (typeof err === 'string') return err;
  const anyErr = err as {
    reason?: string;
    shortMessage?: string;
    message?: string;
    info?: { error?: { message?: string } };
  };
  if (anyErr.reason) return anyErr.reason;
  if (anyErr.shortMessage) return anyErr.shortMessage;
  if (anyErr.info?.error?.message) return anyErr.info.error.message;
  if (anyErr.message) {
    if (anyErr.message.includes('user rejected') || anyErr.message.includes('ACTION_REJECTED')) {
      return 'Transaction was rejected in wallet.';
    }
    return anyErr.message.slice(0, 160);
  }
  return 'Transaction failed';
}
