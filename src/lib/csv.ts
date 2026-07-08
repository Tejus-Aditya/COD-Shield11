import Papa from 'papaparse'
import type { DeliveryZone, OrderInput, PaymentType } from '../types'
import { generateOrderInput } from './mockData'

export const CSV_COLUMNS: (keyof OrderInput)[] = [
  'customerName',
  'phone',
  'pincode',
  'city',
  'state',
  'orderValue',
  'paymentType',
  'category',
  'productPrice',
  'orderHistoryCount',
  'previousReturns',
  'cancelledOrders',
  'deliveryAttempts',
  'distanceKm',
  'zone',
  'partnerRating',
  'festivalSeason',
  'rainyWeather',
  'fragile',
  'express',
]

function toBool(v: unknown): boolean {
  const s = String(v).trim().toLowerCase()
  return s === 'true' || s === '1' || s === 'yes'
}

function toNum(v: unknown, fallback = 0): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

export function rowToOrderInput(row: Record<string, unknown>): OrderInput {
  return {
    customerName: String(row.customerName ?? 'Unknown Customer'),
    phone: String(row.phone ?? ''),
    pincode: String(row.pincode ?? ''),
    city: String(row.city ?? ''),
    state: String(row.state ?? ''),
    orderValue: toNum(row.orderValue, 999),
    paymentType: (String(row.paymentType ?? 'COD') === 'Prepaid' ? 'Prepaid' : 'COD') as PaymentType,
    category: String(row.category ?? 'Fashion & Apparel'),
    productPrice: toNum(row.productPrice, 999),
    orderHistoryCount: toNum(row.orderHistoryCount, 0),
    previousReturns: toNum(row.previousReturns, 0),
    cancelledOrders: toNum(row.cancelledOrders, 0),
    deliveryAttempts: toNum(row.deliveryAttempts, 1),
    distanceKm: toNum(row.distanceKm, 10),
    zone: (['Urban', 'Semi-Urban', 'Rural'].includes(String(row.zone)) ? row.zone : 'Urban') as DeliveryZone,
    partnerRating: toNum(row.partnerRating, 4),
    festivalSeason: toBool(row.festivalSeason),
    rainyWeather: toBool(row.rainyWeather),
    fragile: toBool(row.fragile),
    express: toBool(row.express),
  }
}

export function parseCsvFile(file: File): Promise<OrderInput[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data.map(rowToOrderInput)
          resolve(rows)
        } catch (e) {
          reject(e)
        }
      },
      error: (err: Error) => reject(err),
    })
  })
}

export function generateSampleCsv(rowCount = 25): string {
  const header = CSV_COLUMNS.join(',')
  const rows: string[] = []
  for (let i = 0; i < rowCount; i++) {
    const input = generateOrderInput()
    const row = CSV_COLUMNS.map((col) => {
      const val = input[col]
      if (typeof val === 'string' && val.includes(',')) return `"${val}"`
      return String(val)
    }).join(',')
    rows.push(row)
  }
  return [header, ...rows].join('\n')
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function generateDemoRows(count = 25): OrderInput[] {
  return Array.from({ length: count }, () => generateOrderInput())
}
