import type { Calendar } from '@/types';

export function formatBillion(value: number, showSign = false): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('vi-VN', {
    minimumFractionDigits: abs < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  });
  const sign = value < 0 ? '-' : showSign && value > 0 ? '+' : '';
  return `${sign}${formatted} tỷ`;
}

export function formatPercent(value: number, decimals = 1, showSign = false): string {
  const sign = value > 0 && showSign ? '+' : '';
  return `${sign}${value.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatQuarterYear(calendar: Pick<Calendar, 'quarter' | 'year'>): string {
  return `Quý ${calendar.quarter}, Năm ${calendar.year}`;
}

export function formatDossierCode(
  calendar: Pick<Calendar, 'turn' | 'quarter' | 'year'>,
  suffix = 'BC',
): string {
  const seq = String(calendar.turn).padStart(3, '0');
  return `Số: ${seq}/Q${calendar.quarter}-N${calendar.year}/${suffix}`;
}
