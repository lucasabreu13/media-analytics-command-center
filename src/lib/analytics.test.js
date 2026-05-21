import { describe, expect, it } from 'vitest'
import { abTestSummary, calculateKpis, validateTracking } from './analytics.js'

describe('media analytics calculations', () => {
  it('calculates ROI, CTR, CPC and CAC from campaign totals', () => {
    const result = calculateKpis([
      { spend: 100, revenue: 400, impressions: 1000, clicks: 100, conversions: 10 },
      { spend: 50, revenue: 150, impressions: 500, clicks: 50, conversions: 5 },
    ])

    expect(result.roi).toBeCloseTo(11 / 3, 5)
    expect(result.ctr).toBeCloseTo(0.1)
    expect(result.cpc).toBeCloseTo(1)
    expect(result.cac).toBeCloseTo(10)
  })

  it('calculates tag health from valid events', () => {
    const result = validateTracking([
      { platform: 'GTM', status: 'ok' },
      { platform: 'Meta Pixel', status: 'warning' },
      { platform: 'GA4', status: 'ok' },
    ])

    expect(result.healthScore).toBe(67)
    expect(result.validEvents).toBe(2)
  })

  it('marks a conversion uplift as significant when z-score passes threshold', () => {
    const result = abTestSummary({
      control: { sessions: 10000, conversions: 400 },
      variant: { sessions: 10000, conversions: 520 },
    })

    expect(result.lift).toBeGreaterThan(0.29)
    expect(result.significant).toBe(true)
  })
})
