import { estimateShares, formatCountdown, parseAmountInput, progressPercent } from '../utils'

describe('ico-deal utils', () => {
  it('parseAmountInput filters non-digits and preserves empty draft', () => {
    expect(parseAmountInput('')).toEqual({ amountText: '', amount: 0 })
    expect(parseAmountInput('1.2a,000')).toEqual({ amountText: '12000', amount: 12000 })
    expect(parseAmountInput('0005000')).toEqual({ amountText: '5000', amount: 5000 })
    expect(parseAmountInput('000')).toEqual({ amountText: '0', amount: 0 })
    expect(parseAmountInput('123456789012345').amountText).toHaveLength(12)
  })

  it('progressPercent rounds and keeps value above 100', () => {
    expect(progressPercent(100, 0)).toBe(0)
    expect(progressPercent(-10, 100)).toBe(0)
    expect(progressPercent(150, 100)).toBe(150)
    expect(progressPercent(1, 3)).toBe(33)
    expect(progressPercent(1475000, 1900000)).toBe(78)
  })

  it('estimateShares follows floor formula with issue price floor 10', () => {
    expect(estimateShares(0, 1475000, 17500)).toBe(0)
    expect(estimateShares(5000, 1475000, 0)).toBe(0)
    expect(estimateShares(5000, 1475000, 17500)).toBe(59)
    expect(estimateShares(200000, 1475000, 17500)).toBe(2372)
    expect(estimateShares(2500, 100000, 2500)).toBe(11)
  })

  it('formatCountdown formats to seconds and handles terminal states', () => {
    const target = new Date('2026-12-25T12:00:00+08:00').getTime()
    expect(formatCountdown(undefined, target)).toBe('—')
    expect(formatCountdown('invalid', target)).toBe('—')
    expect(formatCountdown('2026-12-25T12:00:00+08:00', target)).toBe('已结束')
    expect(formatCountdown('2026-12-25T12:00:00+08:00', target - 3661 * 1000)).toBe('01:01:01')
    expect(formatCountdown('2026-12-25T12:00:00+08:00', target - (86400 + 3600 + 5) * 1000)).toBe(
      '1天 01:00:05'
    )
  })
})
