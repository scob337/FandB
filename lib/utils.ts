import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// One numeral style for the whole dashboard: Arabic-Indic digits with
// thousands separators, so every figure reads consistently.
const dashboardNumberFormat = new Intl.NumberFormat('ar-EG', {
  maximumFractionDigits: 0,
})

export function formatNumber(value: number) {
  return dashboardNumberFormat.format(Number.isFinite(value) ? value : 0)
}

