/**
 * Centralized Currency & Residency Formatting Utility
 * Keeps all database and API calculations in base USD ($) while displaying
 * localized Sri Lankan Rupees (LKR) when "Sri Lankan Resident" is selected.
 */

export const USD_TO_LKR_RATE =
  Number(import.meta.env.VITE_USD_TO_LKR_RATE) > 0
    ? Number(import.meta.env.VITE_USD_TO_LKR_RATE)
    : 300;

export const RESIDENCY_STORAGE_KEY = 'serenity_bay_residency';

/**
 * Normalizes any residency label ("Sri Lankan Resident (LKR)", "Resident", "Non-Resident (USD)")
 * into the canonical API value: "Resident" or "Non-Resident".
 *
 * @param {string} value
 * @returns {'Resident' | 'Non-Resident'}
 */
export function normalizeResidency(value) {
  const lower = String(value || '').trim().toLowerCase();
  if (lower.includes('resident') && !lower.includes('non')) {
    return 'Resident';
  }
  return 'Non-Resident';
}

/**
 * Checks whether a residency value represents a Sri Lankan Resident.
 *
 * @param {string} residency
 * @returns {boolean}
 */
export function isResidentResidency(residency) {
  return normalizeResidency(residency) === 'Resident';
}

/**
 * Reads the persisted guest residency preference from localStorage.
 *
 * @returns {'Resident' | 'Non-Resident'}
 */
export function getStoredResidency() {
  try {
    const saved = localStorage.getItem(RESIDENCY_STORAGE_KEY);
    return normalizeResidency(saved);
  } catch {
    return 'Non-Resident';
  }
}

/**
 * Persists the guest residency preference and notifies other mounted components.
 *
 * @param {string} residency
 * @returns {'Resident' | 'Non-Resident'}
 */
export function setStoredResidency(residency) {
  const normalized = normalizeResidency(residency);
  try {
    localStorage.setItem(RESIDENCY_STORAGE_KEY, normalized);
    window.dispatchEvent(new CustomEvent('residencyChange', { detail: normalized }));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  return normalized;
}

/**
 * Converts a USD amount to rounded Sri Lankan Rupees (LKR).
 *
 * @param {number|string} usdAmount
 * @param {number} [rate=USD_TO_LKR_RATE]
 * @returns {number}
 */
export function convertUsdToLkr(usdAmount, rate = USD_TO_LKR_RATE) {
  const num = Number(usdAmount) || 0;
  return Math.round(num * rate);
}

/**
 * Formats a base USD amount into LKR (for Sri Lankan Residents) or USD (for Non-Residents).
 *
 * @param {number|string} usdAmount
 * @param {string} [residency='Non-Resident']
 * @param {object} [options]
 * @param {number} [options.usdDecimals=0] - Decimal places when displaying USD
 * @param {boolean} [options.forceUsd=false] - Force USD display regardless of residency
 * @returns {string}
 */
export function formatCurrency(usdAmount, residency = 'Non-Resident', options = {}) {
  const { usdDecimals = 0, forceUsd = false } = options;
  const numericUsd = Number(usdAmount) || 0;

  if (!forceUsd && isResidentResidency(residency)) {
    const lkrValue = convertUsdToLkr(numericUsd);
    return `LKR ${lkrValue.toLocaleString('en-US')}`;
  }

  return `$${numericUsd.toLocaleString('en-US', {
    minimumFractionDigits: usdDecimals,
    maximumFractionDigits: usdDecimals,
  })}`;
}

/**
 * Returns a subtle USD base equivalent label for LKR invoices/checkouts.
 *
 * @param {number|string} usdAmount
 * @returns {string}
 */
export function formatUsdEquivalent(usdAmount) {
  const numericUsd = Number(usdAmount) || 0;
  return `≈ $${numericUsd.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} USD`;
}

/**
 * Resolves the effective base USD nightly rate for a room based on guest residency.
 *
 * @param {object} room
 * @param {string} [residency='Non-Resident']
 * @returns {number}
 */
export function getEffectiveRoomNightlyRate(room, residency = 'Non-Resident') {
  const nonResidentRate =
    Number(room?.price_per_night) ||
    Number(String(room?.price || '').replace(/[^0-9.]/g, '')) ||
    0;
  if (isResidentResidency(residency)) {
    const residentRate = Number(room?.resident_price_per_night) || 0;
    return residentRate > 0 ? residentRate : Math.round(nonResidentRate * 0.75);
  }
  return nonResidentRate;
}
