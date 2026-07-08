import type { OrderInput, Prediction, RiskCategory, SuggestedAction, TopFactor } from '../types'

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function jitter(range: number): number {
  return (Math.random() * 2 - 1) * range
}

interface FactorContribution {
  label: string
  points: number // signed contribution to risk score
  reason?: string
}

function riskCategoryFor(score: number): RiskCategory {
  if (score <= 35) return 'Low'
  if (score <= 65) return 'Medium'
  return 'High'
}

const ACTION_LIBRARY: Record<string, Omit<SuggestedAction, 'expectedSavings'>> = {
  callCustomer: { action: 'Call customer to confirm order before shipping', impact: 'High', difficulty: 'Easy' },
  convertPrepaid: { action: 'Convert COD to prepaid via discount incentive', impact: 'High', difficulty: 'Medium' },
  reduceAttempts: { action: 'Reduce delivery attempts by pre-confirming address', impact: 'Medium', difficulty: 'Easy' },
  bestPartner: { action: 'Assign an experienced/high-rated delivery partner', impact: 'Medium', difficulty: 'Medium' },
  delayWeather: { action: 'Delay shipment until weather clears', impact: 'Medium', difficulty: 'Easy' },
  otpVerify: { action: 'Use OTP-based delivery verification', impact: 'Medium', difficulty: 'Easy' },
  advancePayment: { action: 'Recommend partial advance payment', impact: 'High', difficulty: 'Medium' },
  manualReview: { action: 'Flag for manual review before dispatch', impact: 'Low', difficulty: 'Easy' },
}

export function predictRisk(input: OrderInput): Prediction {
  const contributions: FactorContribution[] = []
  let score = 15

  // Payment type
  if (input.paymentType === 'COD') {
    const pts = 18 + jitter(2) * 0.5 + 2
    contributions.push({ label: 'COD payment method', points: pts, reason: 'COD payment method carries higher non-acceptance risk' })
    score += pts
  } else {
    const pts = -25
    contributions.push({ label: 'Prepaid order', points: pts, reason: 'Prepaid order already settled, minimal non-acceptance risk' })
    score += pts
  }

  // Previous returns
  if (input.previousReturns > 0) {
    const pts = Math.min(input.previousReturns * 7, 28)
    contributions.push({
      label: 'Previous returns',
      points: pts,
      reason: `${input.previousReturns} previous return${input.previousReturns > 1 ? 's' : ''} from this customer`,
    })
    score += pts
  }

  // Cancelled orders
  if (input.cancelledOrders > 0) {
    const pts = Math.min(input.cancelledOrders * 6, 24)
    contributions.push({
      label: 'Cancelled order history',
      points: pts,
      reason: `${input.cancelledOrders} cancelled order${input.cancelledOrders > 1 ? 's' : ''} in customer history`,
    })
    score += pts
  }

  // Delivery attempts
  if (input.deliveryAttempts > 1) {
    const extra = input.deliveryAttempts - 1
    const pts = Math.min(extra * 5, 20)
    contributions.push({
      label: 'Multiple delivery attempts',
      points: pts,
      reason: `${input.deliveryAttempts} delivery attempts required historically`,
    })
    score += pts
  }

  // Distance
  if (input.distanceKm > 40) {
    const pts = 12 + (input.distanceKm - 40) * 0.15
    contributions.push({
      label: 'Long delivery distance',
      points: pts,
      reason: `Long delivery distance of ${input.distanceKm}km from warehouse`,
    })
    score += pts
  } else if (input.distanceKm > 15) {
    const pts = 5 + (input.distanceKm - 15) * 0.2
    contributions.push({
      label: 'Moderate delivery distance',
      points: pts,
      reason: `Delivery distance of ${input.distanceKm}km is above the local coverage radius`,
    })
    score += pts
  }

  // Zone
  if (input.zone === 'Rural') {
    const pts = 15
    contributions.push({ label: 'Rural delivery zone', points: pts, reason: 'Rural delivery zone with limited courier coverage' })
    score += pts
  } else if (input.zone === 'Semi-Urban') {
    const pts = 7
    contributions.push({ label: 'Semi-urban delivery zone', points: pts, reason: 'Semi-urban zone with moderate courier coverage' })
    score += pts
  }

  // Partner rating
  if (input.partnerRating < 3.5) {
    const pts = (3.5 - input.partnerRating) * 10
    contributions.push({
      label: 'Low-rated delivery partner',
      points: pts,
      reason: `Low-rated delivery partner assigned (${input.partnerRating.toFixed(1)}/5)`,
    })
    score += pts
  } else if (input.partnerRating >= 4.5) {
    const pts = -5
    contributions.push({ label: 'High-rated delivery partner', points: pts, reason: 'High-rated, reliable delivery partner assigned' })
    score += pts
  }

  // Festival season
  if (input.festivalSeason) {
    const pts = 8 + jitter(2)
    contributions.push({ label: 'Festival season surge', points: pts, reason: 'Order placed during festival season surge' })
    score += pts
  }

  // Rainy weather
  if (input.rainyWeather) {
    const pts = 6 + jitter(2)
    contributions.push({ label: 'Rainy weather', points: pts, reason: 'Rainy weather may disrupt delivery in this region' })
    score += pts
  }

  // Fragile
  if (input.fragile) {
    const pts = 4 + jitter(2)
    contributions.push({ label: 'Fragile product', points: pts, reason: 'Fragile product increases handling and damage risk' })
    score += pts
  }

  // Express
  if (input.express) {
    const pts = -4
    contributions.push({ label: 'Express delivery', points: pts, reason: 'Express delivery improves tracking and handling quality' })
    score += pts
  }

  // Order history (loyalty discount)
  if (input.orderHistoryCount > 5) {
    const pts = -Math.min((input.orderHistoryCount - 5) * 0.8, 12)
    contributions.push({ label: 'Loyal customer history', points: pts, reason: `Loyal customer with ${input.orderHistoryCount} past orders builds trust` })
    score += pts
  }

  // High value order
  const effectiveValue = input.orderValue || input.productPrice
  if (input.paymentType === 'COD' && effectiveValue > 3000) {
    const pts = clamp((effectiveValue - 3000) / 500, 0, 10)
    contributions.push({
      label: 'High order value (COD)',
      points: pts,
      reason: `High order value of ₹${effectiveValue.toLocaleString('en-IN')} on COD raises non-collection risk`,
    })
    score += pts
  }

  // jitter for realism
  const noise = jitter(4)
  score += noise

  score = clamp(Math.round(score), 0, 100)
  const riskCategory = riskCategoryFor(score)

  // Confidence
  const extremeness = Math.abs(score - 50) / 50 // 0..1
  let confidence = 70 + extremeness * 22 + jitter(5)
  confidence = clamp(Math.round(confidence), 55, 99)

  // RTO probability correlates with score
  let rtoProbability = score + jitter(6)
  rtoProbability = clamp(Math.round(rtoProbability), 0, 100)

  // Delivery success probability
  let deliverySuccessProbability = 100 - rtoProbability + jitter(4)
  deliverySuccessProbability = clamp(Math.round(deliverySuccessProbability), 0, 100)

  // Build reasons from contributions with positive points, sorted by magnitude
  const positiveFactors = contributions.filter((c) => c.points > 0.5 && c.reason)
  positiveFactors.sort((a, b) => b.points - a.points)
  let reasons = positiveFactors.slice(0, 6).map((c) => c.reason!)
  if (reasons.length < 3) {
    const negativeButNotable = contributions
      .filter((c) => c.points <= 0.5 && c.reason)
      .sort((a, b) => a.points - b.points)
      .slice(0, 3 - reasons.length)
      .map((c) => c.reason!)
    reasons = [...reasons, ...negativeButNotable]
  }
  if (reasons.length === 0) {
    reasons = ['No significant risk drivers detected for this order profile.']
  }

  // Top factors: normalize absolute contributions to weight summing to ~100
  const allAbs = contributions.map((c) => ({ ...c, abs: Math.abs(c.points) })).filter((c) => c.abs > 0.3)
  allAbs.sort((a, b) => b.abs - a.abs)
  const top = allAbs.slice(0, 5)
  const totalAbs = top.reduce((sum, c) => sum + c.abs, 0) || 1
  const topFactors: TopFactor[] = top.map((c) => ({
    factor: c.label,
    weight: Math.round((c.abs / totalAbs) * 100),
    direction: c.points > 0 ? 'increases' : 'decreases',
  }))
  // fix rounding so it roughly sums to 100
  const sumWeights = topFactors.reduce((s, f) => s + f.weight, 0)
  if (topFactors.length > 0 && sumWeights !== 100) {
    topFactors[0].weight += 100 - sumWeights
  }

  // Suggested actions based on drivers
  const actions: SuggestedAction[] = []
  const addAction = (key: keyof typeof ACTION_LIBRARY, savingsFactor: number) => {
    if (actions.find((a) => a.action === ACTION_LIBRARY[key].action)) return
    const expectedSavings = Math.round(effectiveValue * (score / 100) * savingsFactor)
    actions.push({ ...ACTION_LIBRARY[key], expectedSavings })
  }

  if (input.paymentType === 'COD' && score > 35) {
    addAction('convertPrepaid', 0.35)
    addAction('advancePayment', 0.25)
  }
  if (input.previousReturns > 0 || input.cancelledOrders > 0) {
    addAction('callCustomer', 0.3)
    addAction('manualReview', 0.15)
  }
  if (input.deliveryAttempts > 1) {
    addAction('reduceAttempts', 0.2)
    addAction('otpVerify', 0.18)
  }
  if (input.partnerRating < 3.5) {
    addAction('bestPartner', 0.22)
  }
  if (input.rainyWeather) {
    addAction('delayWeather', 0.15)
  }
  if (actions.length < 2) {
    addAction('callCustomer', 0.3)
    addAction('manualReview', 0.15)
  }
  const suggestedActions = actions.slice(0, 4)

  // AI Explanation
  const topReasonsText = reasons.slice(0, 2).join(' and ').toLowerCase()
  const topAction = suggestedActions[0]?.action.toLowerCase() ?? 'monitor the order closely'
  const aiExplanation = `This order shows a ${riskCategory.toLowerCase()} risk profile with a ${score}% risk score, driven primarily by ${topReasonsText}. The delivery is routed to ${input.city} (${input.zone.toLowerCase()} zone) over ${input.distanceKm}km, which ${input.distanceKm > 25 ? 'adds meaningful logistics complexity' : 'is within a manageable range'}. Based on ${input.previousReturns} prior return(s) and ${input.deliveryAttempts} typical delivery attempt(s) for similar profiles, we estimate a ${rtoProbability}% RTO probability. Recommended next step: ${topAction}.`

  return {
    riskScore: score,
    riskCategory,
    confidence,
    rtoProbability,
    deliverySuccessProbability,
    reasons,
    topFactors,
    suggestedActions,
    aiExplanation,
  }
}
