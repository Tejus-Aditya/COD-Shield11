import type { DeliveryZone, Order, OrderInput, PaymentType } from '../types'
import { predictRisk } from './predictionEngine'
import { storage } from './storage'

export interface CityInfo {
  city: string
  state: string
  pincodePrefix: string
  tier: 1 | 2 | 3
  zone: DeliveryZone
}

export const CITIES: CityInfo[] = [
  { city: 'Bengaluru', state: 'Karnataka', pincodePrefix: '5600', tier: 1, zone: 'Urban' },
  { city: 'Mumbai', state: 'Maharashtra', pincodePrefix: '4000', tier: 1, zone: 'Urban' },
  { city: 'Delhi', state: 'Delhi', pincodePrefix: '1100', tier: 1, zone: 'Urban' },
  { city: 'Hyderabad', state: 'Telangana', pincodePrefix: '5000', tier: 1, zone: 'Urban' },
  { city: 'Chennai', state: 'Tamil Nadu', pincodePrefix: '6000', tier: 1, zone: 'Urban' },
  { city: 'Kolkata', state: 'West Bengal', pincodePrefix: '7000', tier: 1, zone: 'Urban' },
  { city: 'Pune', state: 'Maharashtra', pincodePrefix: '4110', tier: 1, zone: 'Urban' },
  { city: 'Jaipur', state: 'Rajasthan', pincodePrefix: '3020', tier: 2, zone: 'Semi-Urban' },
  { city: 'Lucknow', state: 'Uttar Pradesh', pincodePrefix: '2260', tier: 2, zone: 'Semi-Urban' },
  { city: 'Patna', state: 'Bihar', pincodePrefix: '8000', tier: 2, zone: 'Semi-Urban' },
  { city: 'Guwahati', state: 'Assam', pincodePrefix: '7810', tier: 3, zone: 'Rural' },
  { city: 'Bhopal', state: 'Madhya Pradesh', pincodePrefix: '4620', tier: 2, zone: 'Semi-Urban' },
  { city: 'Surat', state: 'Gujarat', pincodePrefix: '3950', tier: 2, zone: 'Semi-Urban' },
  { city: 'Kochi', state: 'Kerala', pincodePrefix: '6820', tier: 2, zone: 'Semi-Urban' },
  { city: 'Indore', state: 'Madhya Pradesh', pincodePrefix: '4520', tier: 3, zone: 'Rural' },
]

export const CATEGORIES: string[] = [
  'Fashion & Apparel',
  'Footwear',
  'Electronics Accessories',
  'Home & Kitchen',
  'Beauty & Personal Care',
  'Jewelry & Accessories',
  'Toys & Baby Care',
  'Mobile Accessories',
  'Kitchen Appliances',
  'Sports & Fitness',
]

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 'Ishaan', 'Rohan',
  'Ananya', 'Diya', 'Priya', 'Aadhya', 'Saanvi', 'Kiara', 'Myra', 'Anika', 'Navya', 'Riya',
  'Rahul', 'Amit', 'Suresh', 'Ramesh', 'Vikram', 'Neha', 'Pooja', 'Sneha', 'Kavya', 'Meera',
]
const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Reddy', 'Iyer', 'Nair', 'Patel', 'Singh', 'Kumar', 'Das',
  'Mehta', 'Joshi', 'Rao', 'Chatterjee', 'Bose', 'Malhotra', 'Kapoor', 'Agarwal', 'Pillai', 'Menon',
]

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randFloat(min: number, max: number, decimals = 1): number {
  const v = Math.random() * (max - min) + min
  return parseFloat(v.toFixed(decimals))
}

function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)]
}

function randomPhone(): string {
  return `9${randInt(100000000, 999999999)}`
}

function randomPincode(prefix: string): string {
  const suffix = randInt(10, 99)
  return `${prefix}${suffix}`
}

export function generateOrderInput(overrides?: Partial<OrderInput>): OrderInput {
  const cityInfo = pick(CITIES)
  const isRuralTier = cityInfo.tier === 3
  const isSemiTier = cityInfo.tier === 2

  const paymentType: PaymentType = Math.random() < (isRuralTier ? 0.82 : isSemiTier ? 0.68 : 0.55) ? 'COD' : 'Prepaid'
  const category = pick(CATEGORIES)
  const productPrice = randInt(199, 8999)
  const orderValue = productPrice + randInt(0, 300)
  const festivalSeason = Math.random() < 0.22
  const rainyWeather = Math.random() < (isRuralTier ? 0.3 : 0.18)
  const fragile = Math.random() < 0.15
  const express = Math.random() < 0.2

  const previousReturns = Math.random() < (isRuralTier ? 0.35 : 0.2) ? randInt(1, 4) : 0
  const cancelledOrders = Math.random() < 0.18 ? randInt(1, 3) : 0
  const orderHistoryCount = randInt(0, 25)
  const deliveryAttempts = Math.random() < (isRuralTier ? 0.4 : 0.22) ? randInt(2, 4) : 1
  const distanceKm = isRuralTier
    ? randInt(20, 90)
    : isSemiTier
      ? randInt(8, 45)
      : randInt(1, 25)
  const partnerRating = randFloat(2.4, 5, 1)

  const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`

  const base: OrderInput = {
    customerName: name,
    phone: randomPhone(),
    pincode: randomPincode(cityInfo.pincodePrefix),
    city: cityInfo.city,
    state: cityInfo.state,
    orderValue,
    paymentType,
    category,
    productPrice,
    orderHistoryCount,
    previousReturns,
    cancelledOrders,
    deliveryAttempts,
    distanceKm,
    zone: cityInfo.zone,
    partnerRating,
    festivalSeason,
    rainyWeather,
    fragile,
    express,
  }

  return { ...base, ...overrides }
}

function randomPastDate(daysBack: number): string {
  const now = Date.now()
  const past = now - randInt(0, daysBack) * 24 * 60 * 60 * 1000 - randInt(0, 24 * 60 * 60 * 1000)
  return new Date(past).toISOString()
}

export function generateSeedOrders(count: number): Order[] {
  const orders: Order[] = []
  for (let i = 0; i < count; i++) {
    const input = generateOrderInput()
    const prediction = predictRisk(input)
    const createdAt = randomPastDate(30)
    orders.push({
      ...input,
      id: `ORD-${(100000 + i).toString()}-${randInt(100, 999)}`,
      createdAt,
      prediction,
    })
  }
  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return orders
}

export function seedIfEmpty(): Order[] {
  const existing = storage.getOrders()
  if (existing.length > 0) return existing
  const seeded = generateSeedOrders(randInt(180, 250))
  storage.setOrders(seeded)
  return seeded
}
