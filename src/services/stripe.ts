/**
 * Stripe Service
 * Fetches MRR and subscription metrics via backend proxy.
 * Uses restricted key (read-only) — never expose live secret key client-side.
 */

import axios from 'axios';
import type { StripeMetrics } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchMetrics(): Promise<StripeMetrics> {
  const { data } = await axios.get(`${API_BASE}/stripe/metrics`);
  return data as StripeMetrics;
}

export function formatMRR(cents: number, currency = 'usd'): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  });
}

export function formatMRRShort(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 1000) return `$${(dollars / 1000).toFixed(1)}k`;
  return `$${Math.round(dollars)}`;
}
